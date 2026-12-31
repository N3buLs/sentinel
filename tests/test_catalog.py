"""Tests de lo que cuenta cada consulta: un caso normal y otro con fallo. Datos inventados."""

from sentinel.tools.catalog import CATALOG


def read(tool: str, *rows: dict) -> list[dict]:
    """Los hechos que salen de unos resultados, comprobando antes su forma."""
    spec = CATALOG[tool]
    return spec.read([spec.row.model_validate(row) for row in rows])


def summary(facts: list[dict]) -> list[tuple[str, bool]]:
    return [(fact["text"], fact.get("relevant", False)) for fact in facts]


# --- El equipo ---

def test_devices():
    card = {"name": "Tarjeta", "physical": True, "problem": 0}
    assert summary(read("net.devices", card)) == [("Tarjeta: Windows la detecta sin problemas", False)]
    broken = read("net.devices", card | {"name": "", "problem": 28})[0]
    assert broken["relevant"] and broken["data"] == {"problem": 28}
    # Una tarjeta virtual no cuenta como tarjeta del equipo.
    assert read("net.devices", card | {"physical": False})[0]["kind"] == "net.no_device"


def test_proxy():
    off = {"enabled": False, "server": None, "status": None, "automatic": False}
    on = off | {"enabled": True, "server": "10.0.0.5:8080", "status": "connected"}
    assert summary(read("net.proxy", off)) == [("No hay ningún proxy", False)]
    assert not read("net.proxy", on)[0]["relevant"]
    assert read("net.proxy", on | {"status": "timeout"})[0]["relevant"]


def test_services():
    service = {"name": "Dhcp", "title": "Cliente DHCP", "running": True, "start": "Auto"}
    stopped = service | {"running": False}
    # Uno manual parado es normal: Windows lo arranca cuando hace falta.
    normal = read("service.detail", service, stopped | {"name": "NlaSvc", "start": "Manual"})
    assert [fact["kind"] for fact in normal] == ["service.all_ok"]
    assert summary(read("service.detail", stopped)) == [("Cliente DHCP: parado", True)]
    disabled = read("service.detail", stopped | {"start": "Disabled"})
    assert summary(disabled) == [("Cliente DHCP: desactivado", True)]


def test_repeated_service_errors_are_one_fact():
    error = {"service": "Dhcp", "event": 7000, "time": "2026-12-28T10:00:00+01:00"}
    later = error | {"time": "2026-12-28T10:05:00+01:00"}
    fact, = read("event.service_errors", later, error)
    assert fact["data"] == {"event": 7000, "count": 2}
    assert fact["occurred_at"].minute == 5  # la última vez


def test_no_service_errors_says_what_was_asked():
    spec = CATALOG["event.service_errors"]
    usual = spec.nothing(spec.params())
    assert usual["text"] == "Sin errores recientes en los servicios de red"
    further = spec.nothing(spec.params(names=("Dhcp",), hours=168))
    assert further["text"] == "Dhcp: sin errores en los últimos 7 días"


# --- La conexión ---

def test_ping():
    ping = {"gateway": "192.168.1.1", "sent": 4, "times": [2, 4, 3, 3]}
    assert summary(read("net.ping_gateway", ping)) == [("El router responde en 3 ms", False)]
    lossy = read("net.ping_gateway", ping | {"times": [80, 90]})
    assert summary(lossy) == [("El router responde en 85 ms y pierde 2 de 4 respuestas", True)]
    silent = read("net.ping_gateway", ping | {"times": []})[0]
    assert silent["data"]["replied"] is False and silent["relevant"]


def test_neighbors():
    seen = [
        read("net.neighbors", {"gateway": "192.168.1.1", "state": state})[0]["data"]["seen"]
        for state in (0, 4, 5)
    ]
    assert seen == ["no", "before", "now"]


def test_a_slow_connection_is_not_a_failed_one():
    row = {"destination": "1.1.1.1", "status": "connected", "ms": 20}
    assert summary(read("net.test_tcp", row)) == [("1.1.1.1 contesta en 20 ms", False)]
    slow = read("net.test_tcp", row | {"ms": 5200})
    assert summary(slow) == [("1.1.1.1 contesta en 5,2 segundos", True)]
    assert slow[0]["data"]["status"] == "connected"
    failed = read("net.test_tcp", row | {"status": "timeout", "ms": 8004})
    assert summary(failed) == [("1.1.1.1 no ha contestado en 8 segundos", True)]


def test_dns():
    row = {
        "name": "www.google.com", "public": False, "servers": ["192.168.1.1"],
        "status": "resolved", "ms": 18,
    }
    good = read("net.resolve_dns", row)
    assert summary(good) == [("El DNS configurado encuentra www.google.com en 18 ms", False)]
    failed = read("net.resolve_dns", row | {"status": "timeout", "ms": 7028})
    text = "El DNS configurado no ha contestado en 7 segundos al buscar www.google.com"
    assert summary(failed) == [(text, True)]
    public = read("net.resolve_dns", row | {"public": True, "servers": ["8.8.8.8"]})[0]
    assert public["text"].startswith("El DNS público 8.8.8.8")
    assert public["data"]["configured"] is False
    # Que falle uno público no demuestra nada: muchas redes lo bloquean.
    blocked = row | {"public": True, "servers": ["8.8.8.8"], "status": "timeout", "ms": 7028}
    assert not read("net.resolve_dns", blocked)[0]["relevant"]
    assert read("net.resolve_dns", row | {"servers": [], "status": "no_server"})[0]["relevant"]
