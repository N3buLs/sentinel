"""Conectividad: las reglas de "no tengo internet" y de "va muy lento".

Se comprueba por capas, de dentro hacia fuera:
    tarjeta -> IP -> router -> internet -> DNS -> página
Los números son los del catálogo (docs/rules.md). Los textos están en connectivity_causes.py.
"""

from collections.abc import Iterator
from ipaddress import IPv4Address, IPv4Network

from ..domain import Fact, Limitation
from .base import Incident, Rule, Signal, View
from .connectivity_causes import CAUSES


# --- Los hechos, vistos por las reglas ---

class NetworkView(View):
    """Responde a las preguntas que hacen las reglas. No saca conclusiones."""

    def __init__(self, facts: list[Fact]) -> None:
        super().__init__(facts)
        self.adapters = self.of("net.adapter")
        self.addresses = self.of("net.ip_address")
        self.gateways = self.of("net.gateway")
        self.pings = self.of("net.gateway_ping")
        self.neighbors = self.of("net.neighbor")
        self.exits = self.of("net.tcp_connection")
        self.proxies = [fact for fact in self.of("net.proxy") if fact.data["enabled"]]
        self.stopped_services = self.of("service.state")

        # La página que ha escrito la persona, aparte: no sirve para juzgar la conexión
        self.page_exits = self.of("net.page_connection")
        self.page_dns = self.of("dns.page_resolution")

        dns = self.of("dns.resolution")
        self.own_dns = [fact for fact in dns if fact.data["configured"]]
        self.own_dns_works = self._resolved(self.own_dns)
        self.own_dns_fails = [fact for fact in self.own_dns if fact not in self.own_dns_works]
        # El mismo servidor no sirve para comparar, aunque sea público.
        own_servers = {server for fact in self.own_dns for server in fact.data["servers"]}
        self.other_dns_works = [
            fact for fact in self._resolved(dns)
            if not fact.data["configured"] and not own_servers & set(fact.data["servers"])
        ]

    @staticmethod
    def _resolved(facts: list[Fact]) -> list[Fact]:
        return [fact for fact in facts if fact.data["status"] == "resolved"]

    # Tarjeta
    def adapters_in(self, state: str) -> list[Fact]:
        return [fact for fact in self.adapters if fact.data["state"] == state]

    # Camino hacia fuera
    @property
    def no_gateway(self) -> bool:
        """Si se ha leído la configuración y no hay router. Sin leerla, no se sabe."""
        return bool(self.gateways) and not any(fact.data["gateways"] for fact in self.gateways)

    @property
    def cut_off(self) -> bool:
        """Si el equipo no tiene por dónde salir: ni router ni ninguna tarjeta conectada."""
        no_adapter = self.of("net.no_adapter") or (
            self.adapters and not self.adapters_in("connected")
        )
        return bool(self.no_gateway or no_adapter) and not self.router_seen

    # Servicios de Windows
    @property
    def failing_services(self) -> list[Fact]:
        """Los servicios parados que explican la avería: falla lo que depende de ellos."""
        affected = {
            "WlanSvc": not self.adapters_in("connected")
            and any(fact.data["medium"] == "wifi" for fact in self.adapters_in("disconnected")),
            "Dhcp": any(not usable_addresses(fact) for fact in self.addresses),
            "Dnscache": bool(self.exit_works and self.own_dns_fails),
            "nsi": self.exit_fails,
        }
        return [fact for fact in self.stopped_services if affected.get(fact.subject)]

    @property
    def service_errors(self) -> list[Fact]:
        """Los errores que ha apuntado Windows de esos servicios, no de otros."""
        names = {fact.subject for fact in self.failing_services}
        return [fact for fact in self.of("event.service_error") if fact.subject in names]

    # Router: muchos no contestan al ping, así que también vale verlo en la red
    @property
    def router_seen(self) -> list[Fact]:
        return [fact for fact in self.pings if fact.data["replied"]] + [
            fact for fact in self.neighbors if fact.data["seen"] == "now"
        ]

    # Salida a internet
    @property
    def exit_works(self) -> list[Fact]:
        return [fact for fact in self.exits if fact.data["status"] == "connected"]

    @property
    def proxy_works(self) -> bool:
        return any(fact.data["status"] == "connected" for fact in self.proxies)

    @property
    def exit_fails(self) -> bool:
        # Con un proxy que contesta es normal que la salida directa esté cerrada.
        return bool(self.exits) and not self.exit_works and not self.proxy_works

    # Lo que pregunta el motor
    def is_good(self, fact: Fact) -> bool:
        if fact.kind == "net.adapter":
            return fact.data["state"] == "connected"
        if fact.kind == "net.neighbor":
            return fact.data["seen"] == "now"
        if fact.kind in ("dns.resolution", "dns.page_resolution"):
            return fact.data["status"] == "resolved"
        return True

    def all_works(self) -> bool:
        # Si se sale a internet, la tarjeta, la dirección y el router tienen que funcionar,
        # aunque alguna de esas consultas no haya contestado.
        return bool(
            (self.exit_works or self.proxy_works)
            and self.own_dns_works
            and not self.own_dns_fails
        )

    def broken_area(self) -> str | None:
        if self.exit_fails:
            if self.router_seen:
                return "El router o la línea de internet"
            # Del router puede no saberse nada: entonces no se descarta ninguno
            asked = self.pings or self.neighbors
            return "Tu red de casa" if asked else "Tu red de casa o la línea de internet"
        # Con un proxy que contesta, las páginas las busca él
        if self.own_dns and not self.own_dns_works and not self.proxy_works:
            return "El servidor DNS"
        return None


# --- Reglas del equipo: servicios, tarjeta y dirección IP ---

# Códigos de Windows que apuntan al controlador. El 22 es que está desactivada
DRIVER_CODES = {1, 10, 18, 28, 31, 32, 37, 39, 40, 43, 48, 52}


def stopped_service(net: NetworkView) -> Iterator[Signal]:
    for fact in net.failing_services:
        yield Signal("service", fact, "strong", "Hace falta para tener red y no funciona.")
    for fact in net.service_errors:
        yield Signal("service", fact, "medium", "Windows ha apuntado un error de ese servicio.")


def no_adapter(net: NetworkView) -> Iterator[Signal]:
    missing = net.of("net.no_adapter")
    for fact in missing:
        yield Signal("no_adapter", fact, "strong", "No hay ninguna tarjeta de red disponible.")
    if missing:
        for fact in net.of("net.no_device") + broken_devices(net):
            yield Signal("no_adapter", fact, "strong", "Windows tampoco la detecta bien.")


def broken_driver(net: NetworkView) -> Iterator[Signal]:
    # Con otra tarjeta conectada, esta no es la que deja sin conexión.
    if net.adapters_in("connected"):
        return
    for fact in broken_devices(net):
        if fact.data["problem"] in DRIVER_CODES:
            yield Signal("driver", fact, "strong", "Windows no consigue usar su controlador.")


def disabled_adapter(net: NetworkView) -> Iterator[Signal]:
    if not net.adapters_in("connected"):
        for fact in net.adapters_in("disabled"):
            yield Signal("disabled", fact, "strong", "Está desactivado y no hay otro conectado.")


def disconnected_adapter(net: NetworkView) -> Iterator[Signal]:
    if not net.adapters_in("connected"):
        for fact in net.adapters_in("disconnected"):
            yield Signal("disconnected", fact, "strong", "No está conectado a ninguna red.")


def automatic_address(net: NetworkView) -> Iterator[Signal]:
    for fact in net.addresses:
        addresses = fact.data["addresses"]
        if addresses and all(item["automatic"] for item in addresses):
            yield Signal("no_dhcp", fact, "strong", "El router no le ha dado una dirección IP.")


def slow_cable(net: NetworkView) -> Iterator[Signal]:
    for fact in net.adapters_in("connected"):
        if fact.data.get("slow_cable"):
            yield Signal("cable", fact, "medium", "Un cable en buen estado va mucho más rápido.")


def unstable_wifi(net: NetworkView) -> Iterator[Signal]:
    for fact in net.of("event.wifi_drops"):
        if fact.data["many"]:
            yield Signal("unstable_wifi", fact, "medium", "Se ha cortado varias veces en poco rato.")
            for ping in net.pings:
                if ping.data["lost"]:
                    yield Signal("unstable_wifi", ping, "medium", "Además se pierden respuestas.")


def duplicate_address(net: NetworkView) -> Iterator[Signal]:
    for fact in net.addresses:
        if any(item["duplicate"] for item in fact.data["addresses"]):
            yield Signal("duplicate", fact, "strong", "Windows la marca como repetida.")


def wrong_fixed_address(net: NetworkView) -> Iterator[Signal]:
    for fact in net.addresses:
        if fact.data["dhcp"]:
            continue
        networks = [
            IPv4Network(f"{item['address']}/{item['prefix']}", strict=False)
            for item in usable_addresses(fact)
        ]
        for gateway in net.gateways:
            routers = [IPv4Address(address) for address in gateway.data["gateways"]]
            if gateway.subject == fact.subject and networks and routers and not any(
                router in network for router in routers for network in networks
            ):
                yield Signal("wrong_ip", fact, "strong", "Es fija y no es de la red del router.")


def no_gateway(net: NetworkView) -> Iterator[Signal]:
    if net.no_gateway:
        for fact in net.gateways:
            yield Signal("no_gateway", fact, "strong", "Falta la dirección del router.")


# --- Reglas del router y de la salida a internet ---

def silent_router(net: NetworkView) -> Iterator[Signal]:
    # No contestar al ping es solo un indicio: muchos routers lo tienen bloqueado.
    silent = [fact for fact in net.pings if not fact.data["replied"]]
    for fact in silent:
        yield Signal("router", fact, "weak", "No contesta al ping.")
    if silent:
        for fact in net.neighbors:
            if fact.data["seen"] == "no":
                yield Signal("router", fact, "strong", "Tampoco aparece en la red.")


def slow_router(net: NetworkView) -> Iterator[Signal]:
    for fact in net.pings:
        if fact.data["replied"] and (fact.data["slow"] or fact.data["lost"]):
            yield Signal("slow_router", fact, "medium", "Contesta despacio o con pérdidas.")


def no_exit(net: NetworkView) -> Iterator[Signal]:
    if not (net.exit_fails and net.router_seen):
        return
    for fact in net.exits:
        yield Signal("no_line", fact, "strong", "Desde el router no se llega a este destino.")
    for fact in net.router_seen:
        yield Signal("no_line", fact, "weak", "El equipo sí llega hasta el router.")
    # Si un DNS de fuera contesta, sí hay línea: algo está bloqueando la salida.
    for fact in net.other_dns_works:
        yield Signal(
            "no_line", fact, "strong", "Un servidor de internet sí ha contestado.", "contradicts"
        )


def slow_exit(net: NetworkView) -> Iterator[Signal]:
    # Tienen que ir lentos todos: si es uno solo, el lento es ese destino.
    if net.exit_works and all(fact.data["slow"] for fact in net.exit_works):
        for fact in net.exit_works:
            yield Signal("slow_line", fact, "medium", "Tarda más de un segundo en contestar.")


# --- Reglas del DNS, la página y el proxy ---

def silent_dns(net: NetworkView) -> Iterator[Signal]:
    # Sin salida a internet es normal que no conteste: no se le puede culpar.
    if not net.exit_works:
        return
    for fact in net.own_dns_fails:
        yield Signal("dns", fact, "strong", "El DNS configurado no encuentra la página.")
    if net.own_dns_fails:
        for fact in net.other_dns_works:
            yield Signal("dns", fact, "strong", "Con otro servidor DNS sí se encuentra.")


def dns_is_fine(net: NetworkView) -> Iterator[Signal]:
    for fact in net.own_dns_works:
        yield Signal("dns", fact, "strong", "El DNS configurado sí contesta.", "contradicts")


def slow_dns(net: NetworkView) -> Iterator[Signal]:
    if not net.exit_works:
        return
    slow = [fact for fact in net.own_dns_works if fact.data["slow"]]
    # Si contesta a unas preguntas y a otras no, también se está quedando atrás.
    if net.own_dns_works:
        slow += [fact for fact in net.own_dns_fails if fact.data["status"] == "timeout"]
    for fact in slow:
        yield Signal("slow_dns", fact, "medium", "Tarda demasiado en contestar.")
    if slow:
        for fact in net.other_dns_works:
            if not fact.data["slow"]:
                yield Signal("slow_dns", fact, "strong", "Otro servidor DNS es más rápido.")


def missing_page(net: NetworkView) -> Iterator[Signal]:
    if net.own_dns_works:
        for fact in net.page_dns:
            if fact.data["configured"] and fact.data["status"] != "resolved":
                yield Signal("page", fact, "medium", "No se encuentra tu página y otras sí.")
    if net.own_dns_works and net.exit_works:
        for fact in net.page_exits:
            if fact.data["status"] != "connected":
                yield Signal("page", fact, "medium", "Tu página no contesta y otros sitios sí.")
    if net.own_dns_works:
        for fact in net.own_dns_fails:
            if fact.data["status"] == "not_found":
                yield Signal("page", fact, "medium", "Solo falla esta página: las demás, no.")


def broken_proxy(net: NetworkView) -> Iterator[Signal]:
    broken = [fact for fact in net.proxies if fact.data["status"] != "connected"]
    for fact in broken:
        yield Signal("proxy", fact, "strong", "Está activado, pero no contesta.")
    if broken:
        for fact in net.exit_works:
            yield Signal("proxy", fact, "medium", "Sin pasar por el proxy sí hay conexión.")


# --- Consecuencias: encajan con una causa ya propuesta, pero no la proponen ---

NO_CONNECTION = (
    "no_adapter", "driver", "disabled", "disconnected", "no_dhcp", "duplicate", "wrong_ip", "no_gateway",
    "router",
)


def nothing_gets_out(net: NetworkView) -> Iterator[Signal]:
    if net.exit_fails:
        for cause in (*NO_CONNECTION, "service"):
            for fact in net.exits:
                yield Signal(
                    cause, fact, "weak", "No se puede salir a internet.", consequence=True
                )


# --- Reglas que descartan ---

def router_is_fine(net: NetworkView) -> Iterator[Signal]:
    for cause in NO_CONNECTION:
        for fact in net.router_seen:
            yield Signal(cause, fact, "strong", "El equipo llega hasta el router.", "contradicts")


def exit_is_fine(net: NetworkView) -> Iterator[Signal]:
    for cause in NO_CONNECTION:
        for fact in net.exit_works:
            yield Signal(cause, fact, "strong", "Hay salida a internet.", "contradicts")
    # Si se sale a internet y no se encuentran páginas, la línea no es el problema.
    for cause in ("dns", "slow_dns"):
        for fact in net.exit_works:
            yield Signal(
                cause, fact, "weak", "Hay salida: el fallo no es de la línea.", consequence=True
            )


# --- Ayudas ---

def usable_addresses(fact: Fact) -> list[dict]:
    """Las direcciones que sirven: ni la provisional de Windows ni una repetida."""
    return [
        item for item in fact.data["addresses"] if not item["automatic"] and not item["duplicate"]
    ]


def broken_devices(net: NetworkView) -> list[Fact]:
    return [fact for fact in net.of("net.device") if fact.data["problem"]]


# --- Todo junto ---

CONNECTIVITY = Incident(
    view=NetworkView,
    rules=(
        Rule("C01", no_adapter),
        Rule("C02", disabled_adapter),
        Rule("C03", disconnected_adapter),
        Rule("C04", broken_driver),
        Rule("C05", unstable_wifi),
        Rule("C07", slow_cable),
        Rule("C09", automatic_address),
        Rule("C10", duplicate_address),
        Rule("C11", wrong_fixed_address),
        Rule("C12", no_gateway),
        Rule("C14", router_is_fine),
        Rule("C15", silent_router),
        Rule("C16", slow_router),
        Rule("C17", no_exit),
        Rule("C18", exit_is_fine),
        Rule("C19", silent_dns),
        Rule("C20", dns_is_fine),
        Rule("C21", slow_dns),
        Rule("C23", missing_page),
        Rule("C25", broken_proxy),
        Rule("C31", stopped_service),
        Rule("C35", slow_exit),
        Rule("X07", nothing_gets_out),
    ),
    causes=CAUSES,
    works_title="Ahora mismo la conexión funciona",
    works_summary="Todo lo que se ha comprobado está bien. El problema no ocurre en este momento.",
    works_steps=(
        "Repetir el diagnóstico justo cuando ocurra el problema.",
        "Apuntar la hora y qué estabas haciendo.",
        "Probar con cable para comparar con el Wi-Fi.",
    ),
    works_unknown=(
        Limitation(
            subject="El momento del fallo",
            reason="El problema no ocurría durante el análisis.",
        ),
        Limitation(
            subject="La estabilidad de la conexión",
            reason="Haría falta medirla durante más tiempo.",
        ),
    ),
)
