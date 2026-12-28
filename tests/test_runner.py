"""Tests de los escenarios, los eventos y la ejecución en segundo plano."""

import threading

import pytest

from sentinel import runner
from sentinel.events import EventType
from sentinel.runner import Runner
from sentinel.scenarios import FOLDER, Scenario, load_scenario

ENDINGS = {
    EventType.INVESTIGATION_FINISHED,
    EventType.INVESTIGATION_CANCELLED,
    EventType.INVESTIGATION_FAILED,
}


# --- Ayudas ---

def scenario(duration_ms=0):
    return Scenario.model_validate({
        "agents": {
            "network": [
                {"tool": "net.adapters", "duration_ms": duration_ms},
                {"tool": "net.resolve_dns", "duration_ms": duration_ms, "evidence": 2},
            ],
            "event": [{"tool": "event.service_errors", "duration_ms": duration_ms}],
        }
    })


class Listener:
    """Apunta los eventos y permite esperar al final de cada investigación."""

    def __init__(self):
        self.events = []
        self.ended = threading.Semaphore(0)

    def __call__(self, event):
        self.events.append(event)
        if event.type in ENDINGS:
            self.ended.release()

    def wait_end(self):
        assert self.ended.acquire(timeout=5), "la investigación no ha terminado"


@pytest.fixture
def listener():
    return Listener()


@pytest.fixture
def use_scenario(monkeypatch):
    """Cambia el escenario por uno de prueba y quita las esperas del final."""
    def use(value):
        monkeypatch.setattr(runner, "load_scenario", lambda name: value)
        monkeypatch.setattr(runner, "PHASE_SECONDS", 0)
    return use


# --- Escenarios ---

@pytest.mark.parametrize("name", [file.stem for file in FOLDER.glob("*.json")])
def test_every_scenario_is_valid(name):
    assert load_scenario(name).agents


@pytest.mark.parametrize("name", ["", "no-existe", "../requirements", "C:/Windows/win"])
def test_only_known_scenarios_can_be_loaded(name):
    with pytest.raises(ValueError, match="no existe el escenario"):
        load_scenario(name)


# --- Eventos ---

def test_complete_investigation(listener, use_scenario):
    use_scenario(scenario())
    id = Runner(listener).start("prueba")
    listener.wait_end()

    events = listener.events
    types = [event.type for event in events]
    assert [event.seq for event in events] == list(range(1, len(events) + 1))
    assert {event.investigation_id for event in events} == {id}
    assert events[0].data == {"tools": {"network": 2, "event": 1}}
    assert types[-1] is EventType.INVESTIGATION_FINISHED
    assert types.count(EventType.TOOL_FINISHED) == 3
    assert types.count(EventType.EVIDENCE_ADDED) == 4
    assert [e.data["phase"] for e in events if e.type is EventType.INVESTIGATION_PHASE] == [
        "correlating", "evaluating", "reporting",
    ]


def test_agents_work_at_the_same_time(listener, use_scenario):
    use_scenario(scenario(duration_ms=30))
    Runner(listener).start("prueba")
    listener.wait_end()
    # Los dos empiezan antes de que ninguno termine su primera consulta.
    types = [event.type for event in listener.events]
    before = types[: types.index(EventType.TOOL_FINISHED)]
    assert before.count(EventType.AGENT_STARTED) == 2


def test_lost_events_can_be_recovered(listener, use_scenario):
    use_scenario(scenario())
    investigations = Runner(listener)
    id = investigations.start("prueba")
    listener.wait_end()
    assert investigations.events(id, 3) == listener.events[3:]


# --- Cancelar y fallar ---

def test_cancel_stops_the_investigation(listener, use_scenario):
    use_scenario(scenario(duration_ms=60_000))
    investigations = Runner(listener)
    id = investigations.start("prueba")
    investigations.cancel(id)
    listener.wait_end()
    assert listener.events[-1].type is EventType.INVESTIGATION_CANCELLED
    investigations.cancel(id)  # cancelar otra vez no da error


def test_starting_another_cancels_the_previous(listener, use_scenario):
    use_scenario(scenario(duration_ms=60_000))
    investigations = Runner(listener)
    first = investigations.start("prueba")
    second = investigations.start("prueba")
    listener.wait_end()
    assert first != second
    cancelled = [e for e in listener.events if e.type is EventType.INVESTIGATION_CANCELLED]
    assert [event.investigation_id for event in cancelled] == [first]
    investigations.cancel(second)
    listener.wait_end()


def test_a_failure_is_reported(listener, use_scenario, monkeypatch):
    async def broken(self, agent, steps):
        raise OSError("fallo de prueba")

    use_scenario(scenario())
    monkeypatch.setattr(runner._Run, "_run_agent", broken)
    Runner(listener).start("prueba")
    listener.wait_end()
    last = listener.events[-1]
    assert last.type is EventType.INVESTIGATION_FAILED
    assert last.data == {}  # el detalle del error no se manda a la página


def test_unknown_investigation(listener):
    with pytest.raises(ValueError, match="no existe la investigación"):
        Runner(listener).events("INV-9999", 0)
