"""Tests de los escenarios, los eventos y la ejecución en segundo plano.

Usan escenarios de prueba. Las consultas reales se prueban en test_real.py.
"""

import threading
from datetime import UTC, datetime

import pytest

from sentinel import jobs, runner, web_demo
from sentinel.domain import InvestigationStatus, ResponseLevel, Source
from sentinel.events import EventType
from sentinel.runner import Runner
from sentinel.scenarios import FOLDER, Scenario, load_scenario

ENDINGS = {
    EventType.INVESTIGATION_FINISHED,
    EventType.INVESTIGATION_CANCELLED,
    EventType.INVESTIGATION_FAILED,
}


# --- Ayudas ---

def fact(id):
    return {
        "id": id, "kind": "test", "subject": "prueba", "data": {}, "category": "network",
        "label": "Prueba", "text": "Todo bien", "read_from": "Test",
    }


def scenario(duration_ms=0):
    def step(tool, *ids):
        return {"tool": tool, "duration_ms": duration_ms, "facts": [fact(id) for id in ids]}

    return Scenario.model_validate({
        "incident_type": "connectivity",
        "agents": {
            "network": {
                "task": "Mirando la red",
                "steps": [step("net.adapters", "F1"), step("net.resolve_dns", "F2", "F3")],
            },
            "event": {"task": "Leyendo eventos", "steps": [step("event.service_errors", "F4")]},
        },
        "diagnosis": {
            "level": "ruled_out", "title": "Funciona", "summary": "Todo bien",
            "next_steps": ["Repetir"], "ruled_out": ["F1"],
        },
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
        monkeypatch.setattr(jobs, "SIMULATED_PHASE_SECONDS", 0)
    return use


# --- Escenarios ---

LEVELS = {
    "dns": ResponseLevel.CONFIRMED_CAUSE,
    "wifi": ResponseLevel.PROBABLE_CAUSE,
    "cpu": ResponseLevel.PROBABLE_CAUSE,
    "proveedor": ResponseLevel.FAULT_AREA,
    "correcto": ResponseLevel.RULED_OUT,
    "desactivado": ResponseLevel.CONFIRMED_CAUSE,
    "sin_ip": ResponseLevel.CONFIRMED_CAUSE,
    "proxy": ResponseLevel.CONFIRMED_CAUSE,
    "lenta": ResponseLevel.PROBABLE_CAUSE,
    "contradictorio": ResponseLevel.FAULT_AREA,
    "sin_respuesta": ResponseLevel.RULED_OUT,
    "sin_permisos": ResponseLevel.RULED_OUT,
}
BY_HAND = {"wifi", "cpu"}  # sus reglas todavía no existen


def test_every_scenario_has_its_expected_level():
    assert {file.stem for file in FOLDER.glob("*.json")} == set(LEVELS)


@pytest.mark.parametrize("name, level", LEVELS.items())
def test_scenario_reaches_its_level(name, level):
    # Al crear la investigación, los modelos comprueban que todo está demostrado.
    investigation = load_scenario(name).investigate("INV-0001", "Prueba", datetime.now(UTC))
    assert investigation.diagnosis.level is level
    assert investigation.source is Source.SIMULATED

    # Un hecho no puede estar bien y llamar la atención a la vez.
    relevant = {fact.id for fact in investigation.facts if fact.relevant}
    assert not relevant & set(investigation.diagnosis.ruled_out)


def test_the_engine_solves_the_scenarios():
    solved = {name for name in LEVELS if load_scenario(name).diagnosis is None}
    assert solved == set(LEVELS) - BY_HAND


@pytest.mark.parametrize("name, coverage", [
    ("correcto", "full"), ("sin_respuesta", "partial"), ("sin_permisos", "none"),
])
def test_level_4_says_how_much_was_checked(name, coverage):
    investigation = load_scenario(name).investigate("INV-0001", "Prueba", datetime.now(UTC))
    assert investigation.diagnosis.coverage == coverage


def test_scenario_cannot_mix_both_kinds():
    data = scenario().model_dump()
    data["agents"]["network"]["steps"][0]["rows"] = []
    with pytest.raises(ValueError, match="no las dos cosas"):
        Scenario.model_validate(data)


def test_browser_demo_is_up_to_date():
    message = "ejecuta: python -m sentinel.web_demo"
    assert web_demo.TARGET.read_text(encoding="utf-8") == web_demo.build(), message


@pytest.mark.parametrize("name", ["", "no-existe", "../requirements", "C:/Windows/win"])
def test_only_known_scenarios_can_be_loaded(name):
    with pytest.raises(ValueError, match="no existe el escenario"):
        load_scenario(name)


# --- Eventos ---

def test_complete_investigation(listener, use_scenario):
    use_scenario(scenario())
    id = Runner(listener).start("Prueba", "performance")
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


def test_facts_and_result_reach_the_page(listener, use_scenario):
    use_scenario(scenario())
    investigations = Runner(listener)
    id = investigations.start("No tengo internet", "performance")
    listener.wait_end()

    result = investigations.investigation(id)
    assert result.status is InvestigationStatus.COMPLETED
    assert result.description == "No tengo internet"
    assert result.finished_at >= result.started_at
    # Lo que se ha visto llegar es justo lo que hay en el resultado.
    sent = [e.data["fact"] for e in listener.events if e.type is EventType.EVIDENCE_ADDED]
    by_id = {fact["id"]: fact for fact in sent}
    assert by_id == {fact.id: fact.model_dump(mode="json") for fact in result.facts}


@pytest.mark.parametrize("description", ["", "x" * 301])
def test_description_is_checked_before_starting(listener, use_scenario, description):
    use_scenario(scenario())
    with pytest.raises(ValueError, match="description"):
        Runner(listener).start(description, "performance")
    assert listener.events == []


def test_agents_work_at_the_same_time(listener, use_scenario):
    use_scenario(scenario(duration_ms=30))
    Runner(listener).start("Prueba", "performance")
    listener.wait_end()
    # Los dos empiezan antes de que ninguno termine su primera consulta.
    types = [event.type for event in listener.events]
    before = types[: types.index(EventType.TOOL_FINISHED)]
    assert before.count(EventType.AGENT_STARTED) == 2


def test_lost_events_can_be_recovered(listener, use_scenario):
    use_scenario(scenario())
    investigations = Runner(listener)
    id = investigations.start("Prueba", "performance")
    listener.wait_end()
    assert investigations.events(id, 3) == listener.events[3:]


# --- Cancelar y fallar ---

def test_cancel_stops_the_investigation(listener, use_scenario):
    use_scenario(scenario(duration_ms=60_000))
    investigations = Runner(listener)
    id = investigations.start("Prueba", "performance")
    assert investigations.investigation(id).status is InvestigationStatus.RUNNING
    investigations.cancel(id)
    listener.wait_end()
    assert listener.events[-1].type is EventType.INVESTIGATION_CANCELLED
    cancelled = investigations.investigation(id)
    assert cancelled.status is InvestigationStatus.CANCELLED
    assert cancelled.diagnosis is None and cancelled.facts == []  # no se enseña el final
    investigations.cancel(id)  # cancelar otra vez no da error


def test_starting_another_cancels_the_previous(listener, use_scenario):
    use_scenario(scenario(duration_ms=60_000))
    investigations = Runner(listener)
    first = investigations.start("Prueba", "performance")
    second = investigations.start("Prueba", "performance")
    listener.wait_end()
    assert first != second
    cancelled = [e for e in listener.events if e.type is EventType.INVESTIGATION_CANCELLED]
    assert [event.investigation_id for event in cancelled] == [first]
    investigations.cancel(second)
    listener.wait_end()


def test_a_failure_is_reported(listener, use_scenario, monkeypatch):
    async def broken(self, agent, report):
        raise OSError("fallo de prueba")

    use_scenario(scenario())
    monkeypatch.setattr(jobs.SimulatedJob, "run_agent", broken)
    investigations = Runner(listener)
    id = investigations.start("Prueba", "performance")
    listener.wait_end()
    assert investigations.investigation(id).status is InvestigationStatus.FAILED
    last = listener.events[-1]
    assert last.type is EventType.INVESTIGATION_FAILED
    assert last.data == {}  # el detalle del error no se manda a la página


def test_unknown_investigation(listener):
    with pytest.raises(ValueError, match="no existe la investigación"):
        Runner(listener).events("INV-9999", 0)
