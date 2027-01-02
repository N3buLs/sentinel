"""Tests del motor: cada regla salta cuando debe y no salta en un caso parecido.

Se parte de una red sana y se estropea una cosa cada vez. Todos los datos son inventados.
"""

import random
from datetime import UTC, datetime
from itertools import count

import pytest

from sentinel.domain import (
    HypothesisStatus,
    IncidentType,
    Investigation,
    Limitation,
    ResponseLevel,
    Source,
    ToolRun,
)
from sentinel.evidence import conclude
from sentinel.incidents import INCIDENTS
from sentinel.tools.catalog import CATALOG
from sentinel.tools.registry import make_facts

NOW = datetime(2026, 12, 28, 10, 0, tzinfo=UTC)
CONFIRMED, PROBABLE = ResponseLevel.CONFIRMED_CAUSE, ResponseLevel.PROBABLE_CAUSE
AREA, FINE = ResponseLevel.FAULT_AREA, ResponseLevel.RULED_OUT


# --- Piezas de la red ---

def adapter(name="Wi-Fi", admin=1, media=1, medium=9):
    return {
        "name": name, "description": name, "physical": True,
        "admin": admin, "media": media, "medium": medium,
    }


def ip(address="192.168.1.34", state=4, gateways=("192.168.1.1",), dhcp=True):
    return {
        "name": "Wi-Fi", "physical": True, "dhcp": dhcp,
        "addresses": [{"address": address, "prefix": 24, "state": state}],
        "gateways": list(gateways), "dns": ["192.168.1.1"],
    }


def ping(*times):
    return {"gateway": "192.168.1.1", "sent": 4, "times": list(times)}


def neighbor(state):
    return {"gateway": "192.168.1.1", "state": state}


def tcp(status="connected", ms=20):
    return [
        {"destination": destination, "status": status, "ms": ms}
        for destination in ("1.1.1.1", "8.8.8.8")
    ]


def dns(status="resolved", ms=20, name="www.google.com", server=None):
    return {
        "name": name, "public": server is not None, "servers": [server or "192.168.1.1"],
        "status": status, "ms": ms,
    }


def proxy(enabled=True, status="connected"):
    return {
        "enabled": enabled, "server": "10.0.0.5:8080" if enabled else None,
        "status": status if enabled else None, "automatic": False,
    }


def service(name, running=True, start="Auto"):
    return {"name": name, "title": name, "running": running, "start": start}


HEALTHY = {
    "net.adapters": [adapter()],
    "net.devices": [{"name": "Tarjeta", "physical": True, "problem": 0}],
    "net.ip_config": [ip()],
    "net.ping_gateway": [ping(3, 3, 3, 3)],
    "net.neighbors": [neighbor(5)],
    "net.test_tcp": tcp(),
    "net.resolve_dns": [dns(), dns(name="www.microsoft.com")],
    "net.proxy": [proxy(enabled=False)],
    "service.detail": [service("Dhcp"), service("Dnscache")],
    "event.service_errors": [],
    "event.wifi_drops": [],
}

DEAD_DNS = [dns("timeout", 7000), dns("timeout", 7000, name="www.microsoft.com")]
# Sin conexión fallan también todas las capas de fuera.
OFFLINE = {
    "net.ping_gateway": [], "net.neighbors": [],
    "net.test_tcp": tcp("error", 3), "net.resolve_dns": DEAD_DNS,
}


def diagnose(limitations=(), **changes):
    """Diagnostica la red sana con los cambios que se piden: net_proxy=[...]."""
    changes = {name.replace("_", ".", 1): rows for name, rows in changes.items()}
    return run_tools(HEALTHY | changes, limitations)


def broken(limitations=(), **changes):
    """Lo mismo, pero partiendo de un equipo sin conexión."""
    changes = {name.replace("_", ".", 1): rows for name, rows in changes.items()}
    return run_tools(HEALTHY | OFFLINE | changes, limitations)


def run_tools(answers, limitations):
    runs, facts, numbers = [], [], count(1)
    for tool, rows in answers.items():
        if rows is None:
            continue  # no se ha podido consultar
        spec = CATALOG[tool]
        run = ToolRun(
            id=f"R{len(runs) + 1}", tool=tool, agent=min(spec.allowed_agents), status="ok",
            source=Source.SIMULATED, started_at=NOW, duration_ms=1,
        )
        runs.append(run)
        facts += make_facts(
            spec, [spec.row.model_validate(row) for row in rows], run, NOW, numbers
        )
    result = conclude(IncidentType.CONNECTIVITY, runs, facts, list(limitations))
    # Al crear la investigación, los modelos comprueban que todo encaja y está demostrado.
    Investigation(
        id="INV-0001", description="Prueba", incident_type="connectivity", status="completed",
        mode="rules", source="simulated", started_at=NOW, runs=runs, facts=result.facts,
        hypotheses=result.hypotheses, pending_checks=result.pending_checks,
        limitations=result.limitations, diagnosis=result.diagnosis,
    )
    return result


def main_rules(result):
    """Las reglas que apoyan la causa del diagnóstico."""
    ids = result.diagnosis.hypothesis_ids
    return {
        link.rule_id for h in result.hypotheses if h.id in ids
        for link in h.links if link.relation == "supports"
    }


def alive(result):
    return {h.title for h in result.hypotheses if h.status is not HypothesisStatus.DISCARDED}


# --- Una red sana ---

def test_healthy_network_is_level_4():
    result = diagnose()
    assert result.diagnosis.level is FINE
    assert result.diagnosis.title == "Ahora mismo la conexión funciona"
    assert result.hypotheses == []


def test_same_facts_give_the_same_result():
    assert broken(net_adapters=[adapter(admin=2)]) == broken(net_adapters=[adapter(admin=2)])


# --- Cada regla salta cuando debe ---

OFF, UNPLUGGED = adapter(admin=2, media=2), adapter(media=2)
OTHER_DNS = dns(server="1.1.1.1")
DRIVER = {"name": "Tarjeta", "physical": True, "problem": 10}


def drop(sleeping=False):
    return {"time": NOW, "sleeping": sleeping}


FIRES = [
    ("C01", CONFIRMED, broken, {"net_adapters": [], "net_devices": [], "net_ip_config": []}),
    ("C01", PROBABLE, broken, {"net_adapters": [], "net_ip_config": []}),
    ("C02", CONFIRMED, broken, {"net_adapters": [OFF], "net_ip_config": []}),
    ("C03", CONFIRMED, broken, {"net_adapters": [UNPLUGGED], "net_ip_config": []}),
    ("C04", PROBABLE, broken, {
        "net_adapters": [UNPLUGGED], "net_ip_config": [], "net_devices": [DRIVER],
    }),
    ("C05", PROBABLE, diagnose, {"event_wifi_drops": [drop()] * 4}),
    ("C07", PROBABLE, diagnose, {"net_adapters": [adapter(medium=14) | {"speed_mbps": 10}]}),
    ("C09", CONFIRMED, broken, {"net_ip_config": [ip("169.254.1.2", gateways=())]}),
    ("C10", CONFIRMED, broken, {"net_ip_config": [ip(state=2)]}),
    ("C11", CONFIRMED, broken, {"net_ip_config": [ip("10.0.0.5", dhcp=False)]}),
    ("C12", CONFIRMED, broken, {"net_ip_config": [ip(gateways=())]}),
    ("C15", CONFIRMED, broken, {"net_ping_gateway": [ping()], "net_neighbors": [neighbor(0)]}),
    ("C16", PROBABLE, diagnose, {"net_ping_gateway": [ping(80, 90, 85, 85)]}),
    ("C16", PROBABLE, diagnose, {"net_ping_gateway": [ping(3, 3)]}),
    ("C19", CONFIRMED, diagnose, {"net_resolve_dns": [*DEAD_DNS, OTHER_DNS]}),
    ("C19", PROBABLE, diagnose, {"net_resolve_dns": DEAD_DNS}),
    ("C21", CONFIRMED, diagnose, {"net_resolve_dns": [dns(ms=3000), OTHER_DNS]}),
    ("C21", PROBABLE, diagnose, {"net_resolve_dns": [dns(ms=3000)]}),
    ("C23", PROBABLE, diagnose, {"net_resolve_dns": [dns(), dns("not_found", name="x.com")]}),
    ("C25", CONFIRMED, diagnose, {"net_proxy": [proxy(status="timeout")]}),
    ("C31", PROBABLE, broken, {
        "net_ip_config": [ip("169.254.1.2", gateways=())],
        "service_detail": [service("Dhcp", running=False)],
    }),
    ("C31", CONFIRMED, broken, {
        "net_ip_config": [ip("169.254.1.2", gateways=())],
        "service_detail": [service("Dhcp", running=False)],
        "event_service_errors": [{"service": "Dhcp", "event": 7000, "time": NOW}],
    }),
    ("C35", PROBABLE, diagnose, {"net_test_tcp": tcp(ms=5200)}),
]


@pytest.mark.parametrize("rule, level, start, changes", FIRES)
def test_rule_finds_the_cause(rule, level, start, changes):
    result = start(**changes)
    assert result.diagnosis.level is level
    assert rule in main_rules(result)
    # Sin confirmar, siempre se dice qué falta.
    assert bool(result.pending_checks) is (level is not CONFIRMED)


# --- Casos parecidos en los que NO debe saltar ---

DOES_NOT_FIRE = {
    "C01 si hay tarjeta": {},
    "C02 si hay otro adaptador conectado": {"net_adapters": [adapter(), OFF]},
    "C03 si hay otro adaptador conectado": {"net_adapters": [adapter(), UNPLUGGED]},
    "C04 si hay otro adaptador conectado": {"net_devices": [DRIVER]},
    "C05 si se corta pocas veces": {"event_wifi_drops": [drop()] * 3},
    "C05 si es al suspender el equipo": {"event_wifi_drops": [drop(sleeping=True)] * 9},
    "C07 si el cable va a 100": {"net_adapters": [adapter(medium=14) | {"speed_mbps": 100}]},
    "C07 si no se sabe la velocidad": {"net_adapters": [adapter(medium=14)]},
    "C09 si además tiene una dirección buena": {"net_ip_config": [ip() | {"addresses": [
        {"address": "169.254.1.2", "prefix": 16, "state": 4},
        {"address": "192.168.1.34", "prefix": 24, "state": 4},
    ]}]},
    "C11 si la dirección fija es de la red": {"net_ip_config": [ip(dhcp=False)]},
    "C15 si el router solo bloquea el ping": {"net_ping_gateway": [ping()]},
    "C16 si el router contesta rápido": {"net_ping_gateway": [ping(20, 30, 20, 30)]},
    "C19 si solo falla el DNS público": {"net_resolve_dns": [dns(), dns("timeout", server="1.1.1.1")]},
    "C21 si tarda menos de un segundo": {"net_resolve_dns": [dns(ms=900)]},
    "C25 si el proxy contesta": {"net_proxy": [proxy()]},
    "C31 si el servicio parado no afecta": {"service_detail": [service("Dhcp", running=False)]},
    "C35 si solo un destino va lento": {"net_test_tcp": [tcp()[0], tcp(ms=5200)[1]]},
}


@pytest.mark.parametrize("changes", DOES_NOT_FIRE.values(), ids=DOES_NOT_FIRE.keys())
def test_rule_does_not_blame_without_reason(changes):
    result = diagnose(**changes)
    assert result.diagnosis.level is FINE
    assert alive(result) == set()


@pytest.mark.parametrize("changes", [
    {"net_ip_config": [ip(state=2)]},          # C10
    {"net_ip_config": [ip(gateways=())]},      # C12
])
def test_working_connection_discards_the_cause(changes):
    # C14 y C18: si se llega al router y a internet, eso no puede ser lo que corta la conexión.
    result = diagnose(**changes)
    assert [h.status for h in result.hypotheses] == [HypothesisStatus.DISCARDED]
    assert result.diagnosis.level is FINE
    # Pero lo raro no se esconde.
    strange = {fact.text for fact in result.facts if fact.relevant}
    assert strange and strange <= {item.reason for item in result.limitations}


def test_c20_working_dns_discards_the_dns():
    result = diagnose(net_resolve_dns=[dns(), dns("not_found", name="x.com")])
    assert "El servidor DNS no responde" not in alive(result)


# --- C17: la línea ---

NO_LINE = {"net_test_tcp": tcp("timeout", 8000), "net_resolve_dns": DEAD_DNS}


def test_c17_no_line_is_an_area():
    result = diagnose(**NO_LINE)
    assert result.diagnosis.level is AREA
    assert result.diagnosis.fault_area == "Router o proveedor de internet"
    # El router funciona: tiene que salir en la lista de lo que está bien.
    good = {fact.kind for fact in result.facts if fact.id in result.diagnosis.ruled_out}
    assert "net.gateway_ping" in good


def test_c17_one_destination_is_not_the_line():
    result = diagnose(net_test_tcp=[tcp()[0], tcp("timeout", 8000)[1]])
    assert result.diagnosis.level is FINE


def test_c17_blocked_exit_is_not_the_line():
    # Un DNS de fuera contesta: hay línea, pero algo cierra la salida.
    result = diagnose(net_test_tcp=tcp("timeout", 8000), net_resolve_dns=[dns(), OTHER_DNS])
    assert result.diagnosis.level is AREA
    assert alive(result) == set()


def test_company_proxy_is_not_a_failure():
    # Con un proxy que contesta es normal que la salida directa esté cerrada.
    result = diagnose(net_test_tcp=tcp("timeout", 8000), net_proxy=[proxy()])
    assert result.diagnosis.level is FINE


# --- Reglas comunes ---

DENIED = Limitation(subject="Prueba de conexión", reason="Windows no ha dado permiso")


def test_x01_what_was_not_checked_is_not_fine():
    result = diagnose([DENIED], net_test_tcp=None)
    assert result.diagnosis.title == "No se ha encontrado la avería"
    assert result.diagnosis.coverage == "partial"
    assert DENIED in result.limitations


def test_x01_a_minor_check_does_not_hide_that_it_works():
    # Si se sale a internet, la tarjeta y el router funcionan aunque no se hayan podido leer.
    result = diagnose([DENIED], net_adapters=None, net_ping_gateway=None, net_neighbors=None)
    assert result.diagnosis.title == "Ahora mismo la conexión funciona"
    assert DENIED in result.limitations


def test_nothing_read_is_not_a_result():
    subjects = ("Proxy", "Router", "Router")
    limitations = [Limitation(subject=subject, reason="Sin permiso") for subject in subjects]
    result = run_tools({}, limitations)
    assert result.diagnosis.coverage == "none"
    assert result.diagnosis.title == "No se ha podido revisar el equipo"
    # Si siempre es por lo mismo, se dice una sola vez.
    assert [item.subject for item in result.limitations] == ["Todas las consultas"]


def test_repeated_limitations_are_shown_once():
    result = diagnose([DENIED, DENIED], net_test_tcp=None)
    assert [item.subject for item in result.limitations].count(DENIED.subject) == 1


def test_dns_is_not_blamed_without_knowing_if_there_is_exit():
    # Sin saber si hay salida, no se puede decir "hay conexión, pero falla el DNS".
    result = diagnose([DENIED], net_test_tcp=None, net_resolve_dns=DEAD_DNS)
    assert result.diagnosis.level is AREA
    assert result.diagnosis.fault_area == "El servidor DNS"


def test_x02_a_tie_shows_both_causes():
    result = broken(net_adapters=[OFF, adapter("Ethernet", media=2, medium=14)], net_ip_config=[])
    assert result.diagnosis.level is PROBABLE
    assert len(result.diagnosis.hypothesis_ids) == len(result.pending_checks) == 2


def test_x03_the_first_failure_explains_the_rest():
    # Sin dirección tampoco hay puerta de enlace, pero la causa es la primera.
    result = broken(net_ip_config=[ip("169.254.1.2", gateways=())])
    second = next(h for h in result.hypotheses if h.title == "Falta la dirección del router")
    assert second.status is HypothesisStatus.PROPOSED
    assert second.id not in result.diagnosis.hypothesis_ids


def test_x03_dns_is_not_blamed_without_connection():
    result = broken(net_adapters=[OFF], net_ip_config=[])
    assert not any("DNS" in h.title for h in result.hypotheses)


def test_x03_a_cut_goes_before_a_slow_network():
    result = diagnose(
        net_ping_gateway=[ping(80, 90, 85, 85)], net_resolve_dns=[*DEAD_DNS, OTHER_DNS]
    )
    assert "C19" in main_rules(result)


def test_a_slow_part_does_not_explain_a_cut():
    # El DNS va lento, pero además no hay salida: lo importante es lo segundo.
    result = diagnose(net_test_tcp=tcp("timeout", 8000), net_resolve_dns=[dns(ms=3000), OTHER_DNS])
    assert result.diagnosis.level is AREA
    assert "línea" in result.diagnosis.fault_area


def test_only_hints_stay_in_the_area():
    # El router no contesta al ping y solo se vio hace un rato: no basta para culparlo.
    result = broken(net_ping_gateway=[ping()], net_neighbors=[neighbor(4)])
    assert result.diagnosis.level is AREA
    assert result.diagnosis.hypothesis_ids == []


def test_same_dns_server_does_not_confirm():
    # Si el equipo ya usa 1.1.1.1, preguntarle otra vez no sirve para comparar.
    own = [row | {"servers": ["1.1.1.1"]} for row in DEAD_DNS]
    result = diagnose(net_resolve_dns=[*own, OTHER_DNS])
    assert result.diagnosis.level is PROBABLE


# --- Muchas combinaciones: lo que nunca puede pasar ---

# None es que la consulta no ha salido bien.
OPTIONS = {
    "net.adapters": [None, [], [adapter()], [OFF], [UNPLUGGED], [OFF, UNPLUGGED], [adapter(), OFF]],
    "net.devices": [None, [], [{"name": "T", "physical": True, "problem": 22}], HEALTHY["net.devices"]],
    "net.ip_config": [
        None, [], [ip()], [ip(gateways=())], [ip(state=2)], [ip("10.0.0.5", dhcp=False)],
        [ip("169.254.1.2", gateways=())],
    ],
    "net.ping_gateway": [None, [], [ping()], [ping(3, 3, 3, 3)], [ping(90, 95)]],
    "net.neighbors": [None, [], [neighbor(0)], [neighbor(4)], [neighbor(5)]],
    "net.test_tcp": [None, tcp(), tcp("timeout", 8000), tcp("error", 3), tcp(ms=5200),
                     [tcp()[0], tcp("timeout", 8000)[1]]],
    "net.resolve_dns": [
        None, HEALTHY["net.resolve_dns"], DEAD_DNS, [*DEAD_DNS, OTHER_DNS],
        [dns(ms=3000), OTHER_DNS], [dns(), dns("not_found", name="www.microsoft.com")],
        [dns("no_server", 1)],
    ],
    "net.proxy": [None, [proxy(enabled=False)], [proxy()], [proxy(status="timeout")]],
    "service.detail": [None, [service("Dhcp")], [service("Dhcp", running=False)],
                       [service("WlanSvc", running=False)], [service("nsi", running=False)]],
    "event.wifi_drops": [None, [], [drop()] * 5],
    "event.service_errors": [None, [], [{"service": "Dhcp", "event": 7000, "time": NOW}]],
}


def test_many_combinations_never_lie():
    # Semilla fija: si algo falla, falla siempre igual.
    chance = random.Random(35)
    seen = set()
    for _ in range(3000):
        answers = {tool: chance.choice(options) for tool, options in OPTIONS.items()}
        limitations = [
            Limitation(subject=tool, reason="No se ha podido leer")
            for tool, rows in answers.items() if rows is None
        ]
        # Al crear la investigación, los modelos rechazan un diagnóstico sin demostrar.
        result = run_tools(answers, limitations)
        diagnosis = result.diagnosis
        seen.add((diagnosis.level, diagnosis.coverage))

        def works(kind, status):
            return any(f.kind == kind and f.data["status"] == status for f in result.facts)

        exit_works = works("net.tcp_connection", "connected")
        if diagnosis.level is FINE and diagnosis.coverage == "full":
            assert exit_works or works("net.proxy", "connected"), answers
            assert works("dns.resolution", "resolved"), answers
        if "DNS" in diagnosis.title and diagnosis.level is not AREA:
            assert exit_works, answers  # se afirma que hay conexión
        if "lent" in diagnosis.title:
            # Con un proxy que contesta es normal que la salida directa esté cerrada.
            cut = works("net.tcp_connection", "timeout") and not works("net.proxy", "connected")
            assert exit_works or not cut, answers
        relevant = {fact.id for fact in result.facts if fact.relevant}
        assert not relevant & set(diagnosis.ruled_out), answers
        assert len({(x.subject, x.reason) for x in result.limitations}) == len(result.limitations)

        # Las consultas van a la vez: el orden en que contestan no puede cambiar la respuesta.
        shuffled = list(answers.items())
        chance.shuffle(shuffled)
        other = run_tools(dict(shuffled), limitations).diagnosis
        assert (other.level, other.title) == (diagnosis.level, diagnosis.title), answers

    # Entre todas han salido todos los niveles, así que la prueba no es de adorno.
    assert {level for level, _ in seen} == set(ResponseLevel)
    assert {"full", "partial"} <= {coverage for level, coverage in seen if level is FINE}


# --- Orden interno ---

def test_rules_and_causes_match():
    incident = INCIDENTS[IncidentType.CONNECTIVITY]
    ids = [rule.id for rule in incident.rules]
    assert len(ids) == len(set(ids))
    for cause in incident.causes.values():
        # Quien se puede confirmar tiene que decir con qué prueba.
        assert (cause.confirmed_by is None) is (cause.proof is None)
