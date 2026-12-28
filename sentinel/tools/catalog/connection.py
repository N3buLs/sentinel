"""Herramientas que prueban la conexión. Son las únicas que envían algo a la red.

Los destinos son una lista corta y fija, más la página que escriba la persona. El registro
rechaza cualquier otro. Cada resultado guarda lo que ha tardado,
para distinguir una red lenta de una que no contesta.
"""

from ipaddress import IPv4Address
from statistics import mean
from typing import Any, Literal, get_args

from pydantic import Field

from ...domain.base import Strict
from ..page import PageName
from ..spec import ToolSpec

NETWORK_ONLY = frozenset({"network"})

# Lo que SENTINEL puede contactar siempre fuera de casa.
PublicServer = Literal["1.1.1.1", "8.8.8.8"]                 # Cloudflare y Google
PublicName = Literal["www.microsoft.com", "www.google.com"]
FIXED_DESTINATIONS = (*get_args(PublicServer), *get_args(PublicName))

# A partir de aquí una respuesta se marca como lenta. Son valores iniciales.
SLOW_MS = 1000        # internet y DNS
SLOW_ROUTER_MS = 50   # el router está en casa: tendría que contestar casi al momento


def show_ms(ms: float) -> str:
    """El tiempo como lo diría una persona: 20 ms, 8 segundos, 5,2 segundos."""
    if ms < 1:
        return "menos de 1 ms"
    if ms < SLOW_MS:
        return f"{round(ms)} ms"
    return f"{ms / 1000:.1f}".removesuffix(".0").replace(".", ",") + " segundos"


def is_page(destination: str) -> bool:
    """Si es la página que ha escrito la persona."""
    return destination not in FIXED_DESTINATIONS


# --- net.ping_gateway: si contesta el router ---

class PingRow(Strict):
    gateway: IPv4Address
    sent: int = Field(ge=1)
    times: list[int]


def read_ping(rows: list[PingRow]) -> list[dict[str, Any]]:
    facts = []
    for row in rows:
        lost = row.sent - len(row.times)
        average = mean(row.times) if row.times else None
        slow = average is not None and average >= SLOW_ROUTER_MS
        if average is None:
            text = "El router no contesta al ping"
        else:
            text = f"El router responde en {show_ms(average)}"
            if lost:
                text += f" y pierde {lost} de {row.sent} respuestas"
        facts.append({
            "kind": "net.gateway_ping",
            "category": "network",
            "label": "Router",
            "subject": str(row.gateway),
            "data": {
                "replied": average is not None,
                "latency_ms": average,
                "slow": slow,
                "lost": lost,
                "sent": row.sent,
            },
            "text": text,
            "relevant": slow or lost > 0,
        })
    return facts


PING_GATEWAY = ToolSpec(
    name="net.ping_gateway",
    label="Prueba con el router",
    script="net_ping_gateway.ps1",
    allowed_agents=NETWORK_ONLY,
    timeout_s=20,
    row=PingRow,
    read=read_ping,
)


# --- net.neighbors: si el router aparece en la red ---

class NeighborRow(Strict):
    gateway: IPv4Address
    state: int


def read_neighbors(rows: list[NeighborRow]) -> list[dict[str, Any]]:
    facts = []
    for row in rows:
        if row.state >= 5:
            seen, text = "now", "El router aparece en la red"
        elif row.state >= 2:
            seen, text = "before", "El router se ha visto hace un rato"
        else:
            seen, text = "no", "El router no aparece en la red"
        facts.append({
            "kind": "net.neighbor",
            "category": "network",
            "label": "Router en la red",
            "subject": str(row.gateway),
            "data": {"seen": seen},
            "text": text,
            "relevant": seen == "no",
        })
    return facts


NEIGHBORS = ToolSpec(
    name="net.neighbors",
    label="Equipos vecinos",
    script="net_neighbors.ps1",
    allowed_agents=NETWORK_ONLY,
    timeout_s=15,
    row=NeighborRow,
    read=read_neighbors,
)


# --- net.test_tcp: si hay salida a internet ---

class TcpParams(Strict):
    destination: PublicServer | PageName


class TcpRow(Strict):
    destination: str
    status: Literal["connected", "timeout", "error"]
    ms: int


def read_tcp(rows: list[TcpRow]) -> list[dict[str, Any]]:
    # Solo se dice lo que ha pasado. "No hay internet" lo decide el motor, con varios destinos.
    texts = {
        "connected": "{0} contesta en {1}",
        "timeout": "{0} no ha contestado en {1}",
        "error": "No se ha podido conectar con {0}",
    }
    # Una página concreta puede estar caída: no sirve para juzgar la conexión.
    return [
        {
            "kind": "net.page_connection" if is_page(row.destination) else "net.tcp_connection",
            "category": "network",
            "label": "Tu página" if is_page(row.destination) else "Salida a internet",
            "subject": row.destination,
            "data": {
                "status": row.status,
                "latency_ms": row.ms,
                "slow": row.ms >= SLOW_MS,
            },
            "text": texts[row.status].format(row.destination, show_ms(row.ms)),
            "relevant": row.status != "connected" or row.ms >= SLOW_MS,
        }
        for row in rows
    ]


TEST_TCP = ToolSpec(
    name="net.test_tcp",
    label="Prueba de conexión",
    script="net_test_tcp.ps1",
    allowed_agents=NETWORK_ONLY,
    timeout_s=20,
    params=TcpParams,
    target="destination",
    row=TcpRow,
    read=read_tcp,
)


# --- net.resolve_dns: si el DNS encuentra las páginas ---

class DnsParams(Strict):
    name: PublicName | PageName
    server: PublicServer | None = None  # sin servidor: el que tenga configurado el equipo


class DnsRow(Strict):
    name: str
    public: bool
    servers: list[str]
    status: Literal["resolved", "not_found", "timeout", "error", "no_server"]
    ms: int


def read_dns(rows: list[DnsRow]) -> list[dict[str, Any]]:
    texts = {
        "resolved": "{0} encuentra {1} en {2}",
        "not_found": "{0} dice que {1} no existe",
        "timeout": "{0} no ha contestado en {2} al buscar {1}",
        "error": "{0} ha dado un error al buscar {1}",
        "no_server": "No hay ningún DNS al que preguntar por {1}",
    }
    return [
        {
            "kind": "dns.page_resolution" if is_page(row.name) else "dns.resolution",
            "category": "network",
            "label": "DNS público" if row.public else "DNS configurado",
            "subject": row.name,
            "data": {
                "configured": not row.public,
                "servers": row.servers,
                "status": row.status,
                "latency_ms": row.ms,
                "slow": row.ms >= SLOW_MS,
            },
            "text": texts[row.status].format(
                f"El DNS público {row.servers[0]}" if row.public else "El DNS configurado",
                row.name,
                show_ms(row.ms),
            ),
            # Que falle uno público no demuestra nada: muchas redes lo bloquean.
            "relevant": not row.public and (row.status != "resolved" or row.ms >= SLOW_MS),
        }
        for row in rows
    ]


RESOLVE_DNS = ToolSpec(
    name="net.resolve_dns",
    label="Consulta DNS",
    script="net_resolve_dns.ps1",
    allowed_agents=NETWORK_ONLY,
    timeout_s=30,
    params=DnsParams,
    target="name",
    row=DnsRow,
    read=read_dns,
)
