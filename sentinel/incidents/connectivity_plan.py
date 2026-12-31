"""Conectividad: qué puede consultar cada agente y cuándo no hace falta.

Una consulta solo se omite si con lo que ya se sabe no puede cambiar el diagnóstico.
Si algo no se ha podido leer, no se da por sabido: se sigue consultando.
"""

from .base import Request, Step, Work
from .connectivity import NetworkView

# Dos de cada, para no culpar a la conexión si el que falla es uno de ellos.
SERVERS = ("1.1.1.1", "8.8.8.8")
NAMES = ("www.microsoft.com", "www.google.com")


# --- Cuándo se omite una consulta. Devuelven el motivo, o None si hay que hacerla ---

def without_router(net: NetworkView) -> str | None:
    return "no hay ningún router al que preguntar" if net.no_gateway else None


def router_already_seen(net: NetworkView) -> str | None:
    if net.pings and all(fact.data["replied"] for fact in net.pings):
        return "el router ya ha contestado"
    return without_router(net)


def without_connection(net: NetworkView) -> str | None:
    return "sin conexión no puede contestar" if net.cut_off and net.exit_fails else None


def nothing_works(net: NetworkView) -> str | None:
    # La página solo dice algo si lo demás funciona.
    if net.exit_fails:
        return "no hay salida a internet"
    if net.own_dns and not net.own_dns_works:
        return "el DNS no encuentra ninguna página"
    return None


# --- Cuándo conviene esperar un turno ---

def exit_not_tested(net: NetworkView) -> bool:
    # Sin camino al router, la prueba de internet falla al momento y evita estas consultas.
    return net.cut_off and not net.exits


# --- El plan ---

def plan_connectivity(page: str | None) -> dict[str, Work]:
    """El trabajo de cada agente. page es la página que ha escrito la persona, si la hay."""
    network = [
        # El equipo
        (Step(Request("net.adapters")), Step(Request("net.devices")), Step(Request("net.ip_config"))),
        (Step(Request("net.ping_gateway"), skip_if=without_router), Step(Request("net.proxy"))),
        # Todo lo que puede tardar en rendirse va junto, para no sumar las esperas
        (
            # Los vecinos van después del ping: es lo que hace que aparezca el router
            Step(Request("net.neighbors"), skip_if=router_already_seen),
            # Esta no se omite nunca: es la prueba que confirma que no hay conexión
            *(Step(Request("net.test_tcp", {"destination": server})) for server in SERVERS),
            # El DNS: el del equipo y otros dos para comparar
            *(
                Step(Request("net.resolve_dns", params), without_connection, exit_not_tested)
                for params in (
                    *({"name": name} for name in NAMES),
                    *({"name": NAMES[0], "server": server} for server in SERVERS),
                )
            ),
        ),
    ]
    if page:
        network.append(tuple(
            Step(request, skip_if=nothing_works)
            for request in (
                Request("net.resolve_dns", {"name": page}),
                Request("net.resolve_dns", {"name": page, "server": SERVERS[0]}),
                Request("net.test_tcp", {"destination": page}),
            )
        ))
    return {
        "network": Work("Comprobando router, salida y DNS...", tuple(network)),
        "event": Work(
            "Leyendo eventos de los servicios de red...",
            ((Step(Request("event.service_errors")),),),
        ),
        "system": Work("Revisando los servicios de red...", ((Step(Request("service.detail")),),)),
    }
