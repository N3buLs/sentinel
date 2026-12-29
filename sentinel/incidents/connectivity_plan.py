"""Conectividad: qué se consulta y en qué orden.

De momento el orden es fijo. En la FASE 4 cada agente decidirá su siguiente paso.
"""

from .base import Request, Work

# Dos de cada, para no culpar a la conexión si el que falla es uno de ellos.
SERVERS = ("1.1.1.1", "8.8.8.8")
NAMES = ("www.microsoft.com", "www.google.com")


def plan_connectivity(page: str | None) -> dict[str, Work]:
    """El trabajo de cada agente. page es la página que ha escrito la persona, si la hay."""
    # Las consultas de un mismo grupo se hacen a la vez; los grupos, uno detrás de otro.
    network = [
        # El equipo
        (Request("net.adapters"), Request("net.devices"), Request("net.ip_config")),
        (Request("net.ping_gateway"), Request("net.proxy")),
        # Todo lo que puede tardar en rendirse va junto, para no sumar las esperas
        (
            # Los vecinos van después del ping: es lo que hace que aparezca el router
            Request("net.neighbors"),
            *(Request("net.test_tcp", {"destination": server}) for server in SERVERS),
            # El DNS: el del equipo y otros dos para comparar
            *(Request("net.resolve_dns", {"name": name}) for name in NAMES),
            *(Request("net.resolve_dns", {"name": NAMES[0], "server": server})
              for server in SERVERS),
        ),
    ]
    if page:
        network.append((
            Request("net.resolve_dns", {"name": page}),
            Request("net.resolve_dns", {"name": page, "server": SERVERS[0]}),
            Request("net.test_tcp", {"destination": page}),
        ))
    return {
        "network": Work("Comprobando router, salida y DNS...", tuple(network)),
        "event": Work(
            "Leyendo eventos de los servicios de red...", ((Request("event.service_errors"),),)
        ),
        "system": Work("Revisando los servicios de red...", ((Request("service.detail"),),)),
    }
