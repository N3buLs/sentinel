"""Conectividad: qué puede consultar cada agente y cuándo no hace falta.

Una consulta solo se omite si con lo que ya se sabe no puede cambiar el diagnóstico.
Si algo no se ha podido leer, no se da por sabido: se sigue consultando.
"""

from .base import AgentTask, Option, Plan, Request, Step
from .connectivity import NetworkView

# Dos de cada, para no culpar a la conexión si el que falla es uno de ellos.
SERVERS = ("1.1.1.1", "8.8.8.8")
NAMES = ("www.microsoft.com", "www.google.com")

# Cómo se nombran los servicios que pueden dejar sin conexión.
SERVICES = {
    "WlanSvc": "el servicio del wifi",
    "Dhcp": "el servicio que da la dirección IP",
    "Dnscache": "el servicio de DNS",
    "nsi": "el servicio de interfaz de red",
}
WEEK_HOURS = 7 * 24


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


# --- La primera ronda ---

def first_round(page: str | None) -> list[AgentTask]:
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
    return [
        AgentTask("network", "Comprobando router, salida y DNS...", tuple(network)),
        AgentTask(
            "event",
            "Leyendo errores de red y cortes del wifi...",
            ((Step(Request("event.service_errors")), Step(Request("event.wifi_drops"))),),
        ),
        AgentTask(
            "system", "Revisando los servicios de red...", ((Step(Request("service.detail")),),)
        ),
    ]


# --- Las rondas siguientes: lo que encuentra un agente da trabajo a otro ---

def more_rounds(net: NetworkView) -> list[AgentTask]:
    # Sistema ve un servicio parado que explica la avería y Eventos no ha visto su error en el
    # último día. Pudo fallar antes, y ese error es lo que confirma la causa.
    # Si los eventos no se pudieron leer, tampoco se podrá ahora.
    events_read = net.of("event.no_service_errors") or net.of("event.service_error")
    explained = {fact.subject for fact in net.service_errors}
    stopped = [fact.subject for fact in net.failing_services if fact.subject not in explained]
    if not events_read or not stopped:
        return []
    names = " y ".join(SERVICES[name] for name in stopped)
    return [AgentTask(
        "event",
        "Buscando errores de los últimos 7 días...",
        (tuple(
            Step(Request("event.service_errors", {"names": [name], "hours": WEEK_HOURS}))
            for name in stopped
        ),),
        reason=f"{names} {'está parado' if len(stopped) == 1 else 'están parados'}",
    )]


# --- Lo que puede proponer la IA local cuando las reglas no confirman la causa ---

OPTIONS = {
    "vecinos": Option(
        "network", Request("net.neighbors"), "ver si el router aparece en la red de casa"
    ),
    "servicios_semana": Option(
        "event", Request("event.service_errors", {"hours": WEEK_HOURS}),
        "buscar errores de los servicios de red de los últimos 7 días",
    ),
    "dns_otro_nombre": Option(
        "network", Request("net.resolve_dns", {"name": NAMES[1], "server": SERVERS[0]}),
        "buscar otra página con un DNS público, para comparar",
    ),
}

CONNECTIVITY_PLAN = Plan(first=first_round, more=more_rounds, options=OPTIONS)
