"""Tests del Orchestrator: cuándo pide otra ronda, qué encarga y cuándo para."""

import asyncio
import threading

import pytest
# loop y windows parecen sin usar, pero pytest los necesita para preparar los tests
from test_agents import SOLVED, Investigated, investigate, loop, scenario_answers
from test_engine import HEALTHY, NOW, OFFLINE, adapter, ip, service
from test_real import Investigator, windows

from sentinel.agents import Budget, Orchestrator
from sentinel.domain import InvestigationStatus, ResponseLevel
from sentinel.events import EventType
from sentinel.incidents.base import AgentTask, Plan, Request, Step
from sentinel.incidents.connectivity_plan import SERVICES
from sentinel.tools.catalog import CATALOG

# El wifi no conecta porque su servicio está parado
WIFI_STOPPED = HEALTHY | OFFLINE | {
    "net.adapters": [adapter(media=2)],
    "net.ip_config": [],
    "service.detail": [service("WlanSvc", running=False)],
}
OLD_ERROR = {"service": "WlanSvc", "event": 7000, "time": NOW}
SECOND_ROUND = ("event.service_errors", {"names": ["WlanSvc"], "hours": 168})


def event_queries(done: Investigated) -> list:
    return [query for query in done.asked if query[0] == "event.service_errors"]


def started_again(done: Investigated) -> list[dict]:
    """Los avisos de que un agente vuelve a trabajar."""
    return [data for type, data in done.events
            if type is EventType.AGENT_STARTED and "reason" in data]


# --- Cuándo hay otra ronda ---

def test_a_stopped_service_makes_events_look_further():
    done = investigate(WIFI_STOPPED | {"week": [OLD_ERROR]})
    assert event_queries(done) == [("event.service_errors", {}), SECOND_ROUND]
    assert started_again(done) == [{
        "task": "Buscando errores de los últimos 7 días...",
        "reason": "el servicio del wifi está parado",
        "tools": 1,
    }]


def test_the_second_round_can_confirm_the_cause():
    without = investigate(WIFI_STOPPED).result.diagnosis
    found = investigate(WIFI_STOPPED | {"week": [OLD_ERROR]}).result.diagnosis
    assert without.title == found.title == "Un servicio de red de Windows no funciona"
    assert without.level is ResponseLevel.PROBABLE_CAUSE
    assert found.level is ResponseLevel.CONFIRMED_CAUSE


def test_looking_further_without_luck_is_said_and_not_repeated():
    done = investigate(WIFI_STOPPED)
    assert event_queries(done)[1:] == [SECOND_ROUND]
    assert "WlanSvc: sin errores en los últimos 7 días" in {f.text for f in done.result.facts}


def test_two_stopped_services_are_one_task():
    both = [service("WlanSvc", running=False), service("nsi", running=False)]
    done = investigate(WIFI_STOPPED | {"service.detail": both})
    order, = started_again(done)
    assert order["reason"] == "el servicio del wifi y el servicio de interfaz de red están parados"
    assert order["tools"] == 2


@pytest.mark.parametrize("changes", [
    {"event.service_errors": [OLD_ERROR]},                       # ya se ha visto su error
    {"event.service_errors": None},                              # los eventos no se dejan leer
    {"service.detail": [service("Dhcp", running=False)]},        # parado, pero no tiene que ver
    {"service.detail": None},
])
def test_there_is_no_second_round_without_a_reason(changes):
    done = investigate(WIFI_STOPPED | changes)
    assert started_again(done) == []


@pytest.mark.parametrize("name", SOLVED)
def test_the_scenarios_need_one_round(name):
    # Ninguno tiene un servicio parado: no se puede inventar trabajo.
    assert started_again(investigate(scenario_answers(name))) == []


def test_the_error_of_another_service_confirms_nothing():
    answers = HEALTHY | OFFLINE | {
        "net.ip_config": [ip("169.254.1.2", gateways=())],
        "service.detail": [service("Dhcp", running=False)],
        "event.service_errors": [OLD_ERROR],
    }
    diagnosis = investigate(answers).result.diagnosis
    assert diagnosis.title == "Un servicio de red de Windows no funciona"
    assert diagnosis.level is ResponseLevel.PROBABLE_CAUSE


# --- Límites ---

def test_all_the_rounds_share_the_limit():
    first = len(investigate(WIFI_STOPPED | {"event.service_errors": None}).asked)
    done = investigate(WIFI_STOPPED | {"week": [OLD_ERROR]}, budget=Budget(tools=first))
    assert len(done.asked) == first
    assert Budget.REASON in {item.reason for item in done.result.limitations}


def test_there_are_three_rounds_at_most():
    asked, hours = [], iter(range(1, 99))

    class Registry:
        async def execute(self, tool, agent, params):
            asked.append(params["hours"])
            return FakeAnswer()

    class FakeAnswer:
        facts, limitation = [], None

        class run:
            agent, tool, status, duration_ms = "event", "event.service_errors", "ok", 1

    def another(*_):  # siempre encuentra algo más que pedir
        step = Step(Request("event.service_errors", {"hours": next(hours)}))
        return [AgentTask("event", "Prueba", ((step,),), reason="prueba")]

    plan = Plan(first=another, more=another)
    orchestrator = Orchestrator(
        another(), plan, lambda facts: None, Registry(), Budget(), lambda *_, **__: None
    )
    found = asyncio.run(orchestrator.run())
    assert asked == [1, 2, 3]
    limitation, = found.limitations
    assert (limitation.subject, limitation.reason) == ("Eventos de Windows", Budget.REASON)


# --- De principio a fin, con el ejecutor de verdad ---

def stop_wifi(windows):
    windows.changes |= {
        "net_adapters.ps1": [windows.net_adapters[0] | {"media": 2}],
        "net_ip_config.ps1": [], "net_ping_gateway.ps1": [], "net_neighbors.ps1": [],
        "service_detail.ps1": [
            {"name": "WlanSvc", "title": "Wifi", "running": False, "start": "Auto"}
        ],
        "net_test_tcp.ps1": lambda params: [
            {"destination": params["destination"], "status": "error", "ms": 1}
        ],
    }


def test_the_page_can_follow_both_rounds(windows):
    investigator = Investigator()
    stop_wifi(windows)
    result = investigator.run()
    assert result.status is InvestigationStatus.COMPLETED
    events = [event for event in investigator.events if event.agent == "event"]
    steps = [event.type for event in events if event.type.startswith("agent.")]
    assert steps == [EventType.AGENT_STARTED, EventType.AGENT_FINISHED] * 2
    # El progreso cuadra: lo prometido al empezar más lo que añade la otra ronda.
    types = [event.type for event in investigator.events]
    done = types.count(EventType.TOOL_FINISHED) + types.count(EventType.TOOL_SKIPPED)
    extra = sum(event.data.get("tools", 0) for event in events)
    assert extra == 1
    assert done == sum(investigator.events[0].data["tools"].values()) + extra


def test_the_second_round_can_be_cancelled(windows):
    investigator = Investigator()
    waiting, stopped = threading.Event(), threading.Event()

    async def forever():
        waiting.set()
        try:
            await asyncio.sleep(60)
        finally:
            stopped.set()

    stop_wifi(windows)
    windows.changes["event_service_errors.ps1"] = (
        lambda params: forever() if params["hours"] == 168 else []
    )
    id = investigator.runner.start("Prueba", "connectivity")
    assert waiting.wait(5)
    investigator.runner.cancel(id)
    investigator.wait()
    assert stopped.is_set()
    assert investigator.runner.investigation(id).status is InvestigationStatus.CANCELLED
    investigator.runner.wait_all(5)


def test_what_the_rounds_ask_is_allowed():
    spec = CATALOG["event.service_errors"]
    for name in SERVICES:
        spec.params.model_validate({"names": [name], "hours": 168})
