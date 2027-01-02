"""Herramientas que miran la red del equipo: tarjetas, dirección IP y proxy.

Cada una tiene su script, la forma de sus datos y la lectura que los convierte en hechos.
Aquí solo se cuenta lo que se ve. Decidir qué significa es trabajo del motor de evidencias.
"""

from ipaddress import IPv4Address
from typing import Any, Literal

from pydantic import Field

from ...domain.base import Strict
from ..spec import ToolSpec

NETWORK_ONLY = frozenset({"network"})


# --- net.adapters: tarjetas de red ---

BLUETOOTH = 10
SLOW_CABLE_MBPS = 10  # un cable en buen estado da 100 o más
MEDIUMS = {8: "mobile", 9: "wifi", 14: "cable"}
STATES = {"connected": "conectado", "disconnected": "sin conexión", "disabled": "desactivado"}


class AdapterRow(Strict):
    name: str
    description: str
    physical: bool
    medium: int
    admin: int
    media: int
    speed_mbps: int = 0  # 0: no se sabe


def read_adapters(rows: list[AdapterRow]) -> list[dict[str, Any]]:
    common = {"kind": "net.adapter", "category": "network", "label": "Adaptador de red"}
    # Los virtuales (VMware, VPN...) y el Bluetooth no son los que conectan con el router.
    adapters = [row for row in rows if row.physical and row.medium != BLUETOOTH]
    if not adapters:
        # Que no haya ninguno también es un hecho: explica por qué no hay conexión.
        return [common | {
            "kind": "net.no_adapter", "subject": "Equipo", "data": {},
            "text": "No hay ninguna tarjeta de red", "relevant": True,
        }]

    states = [
        "disabled" if row.admin == 2 else "connected" if row.media == 1 else "disconnected"
        for row in adapters
    ]
    facts = []
    for row, state in zip(adapters, states, strict=True):
        slow = state == "connected" and row.medium == 14 and 0 < row.speed_mbps <= SLOW_CABLE_MBPS
        facts.append(common | {
            "subject": row.name,
            "data": {
                "state": state,
                "slow_cable": slow,
                "medium": MEDIUMS.get(row.medium, "other"),
                "description": row.description,
            },
            "text": f"{row.name} {STATES[state]}" + (f", a solo {row.speed_mbps} Mbps" if slow else ""),
            "relevant": slow or "connected" not in states,  # con uno conectado basta
        })
    return facts


ADAPTERS = ToolSpec(
    name="net.adapters",
    label="Adaptadores de red",
    script="net_adapters.ps1",
    allowed_agents=NETWORK_ONLY,
    timeout_s=15,
    row=AdapterRow,
    read=read_adapters,
)


# --- net.devices: si Windows detecta la tarjeta y su controlador ---

class DeviceRow(Strict):
    name: str
    physical: bool
    problem: int


def read_devices(rows: list[DeviceRow]) -> list[dict[str, Any]]:
    common = {"category": "configuration", "label": "Dispositivo de red"}
    devices = [row for row in rows if row.physical]
    if not devices:
        return [common | {
            "kind": "net.no_device", "subject": "Equipo", "data": {},
            "text": "Windows no detecta ninguna tarjeta de red", "relevant": True,
        }]
    facts = []
    for row in devices:
        name = row.name or "Tarjeta sin nombre"
        facts.append(common | {
            "kind": "net.device",
            "subject": name,
            "data": {"problem": row.problem},
            "text": f"{name}: Windows avisa de un problema (código {row.problem})" if row.problem
                    else f"{name}: Windows la detecta sin problemas",
            "relevant": row.problem != 0,
        })
    return facts


DEVICES = ToolSpec(
    name="net.devices",
    label="Dispositivos de Windows",
    script="net_devices.ps1",
    allowed_agents=NETWORK_ONLY,
    timeout_s=15,
    row=DeviceRow,
    read=read_devices,
)


# --- net.ip_config: dirección IP, puerta de enlace y DNS ---

DUPLICATE = 2


class AddressRow(Strict):
    address: IPv4Address
    prefix: int = Field(ge=0, le=32)
    state: int


class IpConfigRow(Strict):
    name: str
    physical: bool
    dhcp: bool
    addresses: list[AddressRow]
    gateways: list[IPv4Address]
    dns: list[IPv4Address]


def read_ip_config(rows: list[IpConfigRow]) -> list[dict[str, Any]]:
    facts = []
    for row in rows:
        # Un adaptador virtual solo importa si por él se sale a la red, como en una VPN.
        if not row.physical and not row.gateways:
            continue
        common = {"subject": row.name, "category": "network"}
        facts.append(common | {
            "kind": "net.ip_address",
            "label": "Dirección IP",
            "data": {
                "dhcp": row.dhcp,
                "addresses": [
                    {
                        "address": str(item.address),
                        "prefix": item.prefix,
                        "automatic": item.address.is_link_local,  # 169.254: la pone Windows
                        "duplicate": item.state == DUPLICATE,
                    }
                    for item in row.addresses
                ],
                "dns": [str(server) for server in row.dns],
            },
        } | describe_address(row.addresses))
        gateways = [str(gateway) for gateway in row.gateways]
        facts.append(common | {
            "kind": "net.gateway",
            "label": "Puerta de enlace",
            "data": {"gateways": gateways},
            "text": f"Puerta de enlace: {', '.join(gateways)}" if gateways
                    else f"{row.name} no tiene puerta de enlace",
            "relevant": not gateways,
        })
    return facts


def describe_address(addresses: list[AddressRow]) -> dict[str, Any]:
    """El texto de la dirección y si se sale de lo normal."""
    if not addresses:
        return {"text": "Sin dirección IP", "relevant": True}
    for item in addresses:
        if item.state == DUPLICATE:
            return {"text": f"IP repetida en la red: {item.address}", "relevant": True}
    for item in addresses:
        if not item.address.is_link_local:
            return {"text": f"Dirección IP: {item.address}", "relevant": False}
    return {"text": f"IP provisional de Windows: {addresses[0].address}", "relevant": True}


IP_CONFIG = ToolSpec(
    name="net.ip_config",
    label="Configuración IP",
    script="net_ip_config.ps1",
    allowed_agents=NETWORK_ONLY,
    timeout_s=15,
    row=IpConfigRow,
    read=read_ip_config,
)


# --- net.proxy: si el equipo sale a internet a través de otro ---

class ProxyRow(Strict):
    enabled: bool
    server: str | None
    status: Literal["connected", "timeout", "error"] | None
    automatic: bool


def read_proxy(rows: list[ProxyRow]) -> list[dict[str, Any]]:
    facts = []
    for row in rows:
        if row.enabled and row.status == "connected":
            text = "Hay un proxy activado y contesta"
        elif row.enabled:
            text = "Hay un proxy activado, pero no contesta"
        elif row.automatic:
            text = "El proxy se configura solo, con un archivo de la red"
        else:
            text = "No hay ningún proxy"
        facts.append({
            "kind": "net.proxy",
            "category": "configuration",
            "label": "Proxy",
            "subject": row.server or "Equipo",
            "data": {"enabled": row.enabled, "status": row.status, "automatic": row.automatic},
            "text": text,
            "relevant": row.enabled and row.status != "connected",
        })
    return facts


PROXY = ToolSpec(
    name="net.proxy",
    label="Configuración de proxy",
    script="net_proxy.ps1",
    allowed_agents=NETWORK_ONLY,
    timeout_s=20,
    row=ProxyRow,
    read=read_proxy,
)
