"""Tests de la investigación con datos reales, con respuestas de Windows inventadas."""

import asyncio
import threading

import pytest

from sentinel.domain import InvestigationStatus, ResponseLevel, Source
from sentinel.events import EventType
from sentinel.incidents import PLANS
from sentinel.runner import Runner
from sentinel.tools.catalog import CATALOG
from sentinel.tools.catalog.connection import FIXED_DESTINATIONS
from sentinel.tools.page import PageError, clean_page
from sentinel.tools.powershell import PowerShellBlocked, ScriptDenied
from sentinel.tools.registry import Registry, ToolRejected

PAGE = "www.ejemplo.com"


# --- Un Windows inventado con la red sana ---

class FakeWindows:
    """Contesta a cada script. "changes" cambia la respuesta de alguno."""

    def __init__(self):
        self.asked = []
        self.changes = {}

    async def __call__(self, script, params, timeout_s):
        self.asked.append((script, params))
        answer = self.changes.get(script, getattr(self, script.removesuffix(".ps1"), None))
        if callable(answer):
            answer = answer(params)
        if asyncio.iscoroutine(answer):
            answer = await answer
        if isinstance(answer, Exception):
            raise answer
        return answer

    net_adapters = [{
        "name": "Wi-Fi", "description": "Tarjeta", "physical": True,
        "medium": 9, "admin": 1, "media": 1,
    }]
    net_devices = [{"name": "Tarjeta", "physical": True, "problem": 0}]
    net_ip_config = [{
        "name": "Wi-Fi", "physical": True, "dhcp": True, "gateways": ["192.168.1.1"],
        "dns": ["192.168.1.1"], "addresses": [{"address": "192.168.1.34", "prefix": 24, "state": 4}],
    }]
    net_ping_gateway = [{"gateway": "192.168.1.1", "sent": 4, "times": [3, 3, 3, 3]}]
    net_neighbors = [{"gateway": "192.168.1.1", "state": 5}]
    net_proxy = [{"enabled": False, "server": None, "status": None, "automatic": False}]
    service_detail = [{"name": "Dhcp", "title": "Cliente DHCP", "running": True, "start": "Auto"}]
    event_service_errors = []

    def net_test_tcp(self, params):
        return [{"destination": params["destination"], "status": "connected", "ms": 20}]

    def net_resolve_dns(self, params):
        return [{
            "name": params["name"], "public": params["server"] is not None,
            "servers": [params["server"] or "192.168.1.1"], "status": "resolved", "ms": 20,
        }]


@pytest.fixture
def windows(monkeypatch):
    fake = FakeWindows()
    monkeypatch.setattr("sentinel.tools.registry.run_script", fake)
    return fake


class Investigator:
    """Investiga y espera al final."""

    def __init__(self):
        self.events = []
        self._ended = threading.Event()
        self.runner = Runner(self._listen)

    def _listen(self, event):
        self.events.append(event)
        if event.type.startswith("investigation.") and event.type not in (
            EventType.INVESTIGATION_STARTED, EventType.INVESTIGATION_PHASE,
        ):
            self._ended.set()

    def wait(self):
        assert self._ended.wait(5), "la investigación no ha terminado"

    def run(self, page=""):
        id = self.runner.start("No tengo internet", "connectivity", page)
        self.wait()
        return self.runner.investigation(id)


# --- De principio a fin ---

def test_healthy_network(windows):
    investigator = Investigator()
    result = investigator.run()
    assert result.status is InvestigationStatus.COMPLETED
    assert result.source is Source.REAL
    assert result.diagnosis.title == "Ahora mismo la conexión funciona"
    # El progreso llega justo al total que se prometió al empezar, contando lo omitido.
    types = [event.type for event in investigator.events]
    done, skipped = types.count(EventType.TOOL_FINISHED), types.count(EventType.TOOL_SKIPPED)
    assert done == len(result.runs)
    assert done + skipped == sum(investigator.events[0].data["tools"].values())


def test_the_engine_decides_with_what_was_read(windows):
    def no_dns(params):
        works = params["server"] is not None
        return [{
            "name": params["name"], "public": works, "servers": [params["server"] or "192.168.1.1"],
            "status": "resolved" if works else "timeout", "ms": 20 if works else 7000,
        }]

    windows.changes["net_resolve_dns.ps1"] = no_dns
    result = Investigator().run()
    assert result.diagnosis.level is ResponseLevel.CONFIRMED_CAUSE
    assert result.diagnosis.title == "El servidor DNS no responde"


def test_what_windows_denies_is_said(windows):
    windows.changes["service_detail.ps1"] = ScriptDenied()
    result = Investigator().run()
    assert result.status is InvestigationStatus.COMPLETED
    assert "Servicios de Windows" in {item.subject for item in result.limitations}


def test_a_blocked_computer_is_explained(windows, monkeypatch):
    async def blocked(*_):
        raise PowerShellBlocked()

    monkeypatch.setattr("sentinel.tools.registry.run_script", blocked)
    result = Investigator().run()
    assert result.status is InvestigationStatus.COMPLETED
    assert result.diagnosis.title == "No se ha podido revisar el equipo"
    limitation, = result.limitations
    assert "no permite usar PowerShell" in limitation.reason


def test_an_unexpected_error_ends_the_investigation(windows):
    windows.changes["net_proxy.ps1"] = OSError("fallo de prueba")
    investigator = Investigator()
    result = investigator.run()
    assert result.status is InvestigationStatus.FAILED
    assert investigator.events[-1].data == {}


def test_cancel_stops_the_running_tools(windows):
    stopped = threading.Event()
    waiting = threading.Event()

    async def forever():
        waiting.set()
        try:
            await asyncio.sleep(60)
        finally:
            stopped.set()

    windows.changes["net_adapters.ps1"] = lambda params: forever()
    investigator = Investigator()
    id = investigator.runner.start("Prueba", "connectivity")
    assert waiting.wait(5)
    investigator.runner.cancel(id)
    investigator.wait()
    assert stopped.is_set()
    cancelled = investigator.runner.investigation(id)
    assert cancelled.status is InvestigationStatus.CANCELLED
    assert cancelled.facts == [] and cancelled.diagnosis is None
    investigator.runner.wait_all(5)


# --- El plan ---

def test_every_agent_can_do_its_plan():
    for plan in PLANS.values():
        for agent, work in plan(PAGE).items():
            for step in (step for turn in work.turns for step in turn):
                spec = CATALOG[step.request.tool]
                assert agent in spec.allowed_agents
                spec.params.model_validate(step.request.params)


def test_only_known_destinations_are_contacted(windows):
    Investigator().run(PAGE)
    contacted = {params.get("destination") or params.get("name") for _, params in windows.asked}
    assert contacted - {None} == {*FIXED_DESTINATIONS, PAGE}


# --- La página que escribe la persona ---

def test_a_page_that_fails_alone(windows):
    def only_page_fails(params):
        failed = params["destination"] == PAGE
        return [{
            "destination": params["destination"],
            "status": "timeout" if failed else "connected", "ms": 8000 if failed else 20,
        }]

    windows.changes["net_test_tcp.ps1"] = only_page_fails
    result = Investigator().run(PAGE)
    assert result.diagnosis.level is ResponseLevel.PROBABLE_CAUSE
    assert result.diagnosis.title == "Solo falla una página"


def test_a_page_that_works(windows):
    result = Investigator().run(PAGE)
    assert result.diagnosis.level is ResponseLevel.RULED_OUT
    assert "Tu página" in {fact.label for fact in result.facts}


@pytest.mark.parametrize("text, expected", [
    ("", None),
    ("   ", None),
    ("www.ejemplo.com", "www.ejemplo.com"),
    ("  HTTPS://www.Ejemplo.com/ruta?a=1#b ", "www.ejemplo.com"),
    ("http://ejemplo.com:443/", "ejemplo.com"),
    ("españa.es", "xn--espaa-rta.es"),
])
def test_page_is_cleaned(text, expected):
    assert clean_page(text) == expected


@pytest.mark.parametrize("text", [
    "ejemplo", "localhost", "192.168.1.1", "8.8.8.8", "router.local", "equipo.lan", "[::1]",
    "ejemplo.com:22", "usuario@ejemplo.com", "ftp://ejemplo.com", "file:///c:/windows",
    "dos palabras.com", "-a.com", "a..com", "a.com;calc", "a.com'\"", "$(calc).com",
    "a" * 64 + ".com", "a." * 130 + "com",
])
def test_other_addresses_are_rejected(text):
    with pytest.raises(PageError, match="www.ejemplo.com"):
        clean_page(text)


def test_a_bad_page_does_not_stop_the_previous(windows):
    investigator = Investigator()
    with pytest.raises(PageError):
        investigator.runner.start("Prueba", "connectivity", "router.local")
    assert investigator.events == [] and windows.asked == []


def test_only_the_page_of_the_person_is_accepted(windows):
    # Ni un agente ni una IA podrán contactar con otra dirección, aunque esté bien escrita.
    request = ("net.test_tcp", "network", {"destination": "otra-web.com"})
    for registry in (Registry(), Registry(page=PAGE)):
        with pytest.raises(ToolRejected, match="no puede contactar"):
            asyncio.run(registry.execute(*request))
    assert windows.asked == []


def test_unknown_incident_is_rejected():
    with pytest.raises(ValueError):
        Investigator().runner.start("Prueba", "otra-cosa")
