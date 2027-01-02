"""Tests de los escenarios, los eventos y la ejecución en segundo plano.

Las respuestas de Windows son inventadas. Los diagnósticos se prueban en test_real.py.
"""

import asyncio
import threading
from datetime import UTC, datetime

import pytest
from test_real import windows  # noqa: F401

from sentinel import web_demo
from sentinel.domain import InvestigationStatus, ResponseLevel, Source
from sentinel.events import EventType
from sentinel.jobs import Job
from sentinel.runner import Runner
from sentinel.scenarios import FOLDER, Scenario, load_scenario

ENDINGS = {
    EventType.INVESTIGATION_FINISHED,
    EventType.INVESTIGATION_CANCELLED,
    EventType.INVESTIGATION_FAILED,
}


# --- Ayudas ---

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


# --- Escenarios ---

LEVELS = {
    "dns": ResponseLevel.CONFIRMED_CAUSE,
    "wifi": ResponseLevel.PROBABLE_CAUSE,
    "cpu": ResponseLevel.CONFIRMED_CAUSE,
    "memoria": ResponseLevel.CONFIRMED_CAUSE,
    "desahogado": ResponseLevel.RULED_OUT,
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
BY_HAND = {"wifi"}  # Windows no da la señal sin pedir permiso de ubicación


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
    data = load_scenario("wifi").model_dump()
    data["agents"]["network"]["steps"][0]["rows"] = []
    with pytest.raises(ValueError, match="no las dos cosas"):
        Scenario.model_validate(data)


def test_browser_demo_is_up_to_date():
    message = "ejecuta: python -m sentinel.web_demo"
    assert web_demo.TARGET.read_text(encoding="utf-8") == web_demo.build(), message


# --- Eventos ---

def test_complete_investigation(listener, windows):
    id = Runner(listener).start("Prueba", "connectivity")
    listener.wait_end()

    events = listener.events
    types = [event.type for event in events]
    assert [event.seq for event in events] == list(range(1, len(events) + 1))
    assert {event.investigation_id for event in events} == {id}
    assert set(events[0].data["tools"]) == {"network", "event", "system"}
    assert types[-1] is EventType.INVESTIGATION_FINISHED
    assert [e.data["phase"] for e in events if e.type is EventType.INVESTIGATION_PHASE] == [
        "correlating", "evaluating", "reporting",
    ]


def test_facts_and_result_reach_the_page(listener, windows):
    investigations = Runner(listener)
    id = investigations.start("No tengo internet", "connectivity")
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
def test_description_is_checked_before_starting(listener, windows, description):
    with pytest.raises(ValueError, match="description"):
        Runner(listener).start(description, "connectivity")
    assert listener.events == []


def test_agents_work_at_the_same_time(listener, windows):
    Runner(listener).start("Prueba", "connectivity")
    listener.wait_end()
    # Los tres empiezan antes de que ninguno termine su primera consulta.
    types = [event.type for event in listener.events]
    before = types[: types.index(EventType.TOOL_FINISHED)]
    assert before.count(EventType.AGENT_STARTED) == 3


def test_lost_events_can_be_recovered(listener, windows):
    investigations = Runner(listener)
    id = investigations.start("Prueba", "connectivity")
    listener.wait_end()
    assert investigations.events(id, 3) == listener.events[3:]


# --- Cancelar y fallar ---

def test_starting_another_cancels_the_previous(listener, windows):
    windows.changes["net_adapters.ps1"] = lambda params: asyncio.sleep(60)
    investigations = Runner(listener)
    first = investigations.start("Prueba", "connectivity")
    second = investigations.start("Prueba", "connectivity")
    listener.wait_end()
    assert first != second
    cancelled = [e for e in listener.events if e.type is EventType.INVESTIGATION_CANCELLED]
    assert [event.investigation_id for event in cancelled] == [first]
    investigations.cancel(second)
    listener.wait_end()
    investigations.cancel(second)  # cancelar otra vez no da error


def test_a_failure_is_reported(listener, windows, monkeypatch):
    async def broken(self, report):
        raise OSError("fallo de prueba")

    monkeypatch.setattr(Job, "investigate", broken)
    investigations = Runner(listener)
    id = investigations.start("Prueba", "connectivity")
    listener.wait_end()
    assert investigations.investigation(id).status is InvestigationStatus.FAILED
    last = listener.events[-1]
    assert last.type is EventType.INVESTIGATION_FAILED
    assert last.data == {}  # el detalle del error no se manda a la página


def test_only_available_problems_are_analysed(listener):
    with pytest.raises(ValueError, match="todavía no"):
        Runner(listener).start("Excel se cierra", "applications")


def test_unknown_investigation(listener):
    with pytest.raises(ValueError, match="no existe la investigación"):
        Runner(listener).events("INV-9999", 0)
