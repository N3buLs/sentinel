"""Tests de los modelos de datos. Todos los datos son inventados."""

from datetime import UTC, datetime

import pytest
from pydantic import ValidationError

from sentinel.domain import Diagnosis, Fact, Hypothesis, Investigation, ToolRun

NOW = datetime(2026, 12, 25, 10, 0, tzinfo=UTC)


# --- Piezas de ejemplo: un DNS que no responde ---

def make_run(**changes):
    return {
        "id": "R1", "tool": "net.resolve_dns", "agent": "network", "status": "ok",
        "source": "simulated", "started_at": NOW, "duration_ms": 412,
    } | changes


def make_fact(**changes):
    return {
        "id": "F1", "run_id": "R1", "kind": "dns.resolution", "subject": "example.com",
        "data": {"resolved": False}, "observed_at": NOW,
    } | changes


def make_link(**changes):
    return {
        "fact_id": "F1", "relation": "supports", "strength": "strong",
        "rule_id": "TEST", "explanation": "El DNS configurado no responde",
    } | changes


def make_hypothesis(**changes):
    return {
        "id": "H1", "title": "Falla el DNS", "origin": "rule",
        "status": "confirmed", "confidence": "high", "links": [make_link()],
    } | changes


def make_diagnosis(**changes):
    return {
        "level": "confirmed_cause", "summary": "El DNS no responde", "hypothesis_ids": ["H1"],
    } | changes


def make_investigation(**changes):
    return {
        "id": "INV-0001", "description": "No tengo internet", "incident_type": "connectivity",
        "status": "completed", "mode": "rules", "source": "simulated", "started_at": NOW,
        "runs": [make_run()], "facts": [make_fact()], "hypotheses": [make_hypothesis()],
        "diagnosis": make_diagnosis(),
    } | changes


def assert_rejected(model, data, message):
    """Comprueba que se rechaza y que es por el motivo esperado."""
    with pytest.raises(ValidationError, match=message):
        model.model_validate(data)


# --- Casos correctos ---

def test_investigation_survives_json():
    # Se guarda y se recupera igual: lo necesitarán la pantalla y la base de datos.
    original = Investigation.model_validate(make_investigation())
    assert Investigation.model_validate_json(original.model_dump_json()) == original


def test_running_investigation_starts_empty():
    data = make_investigation(
        status="running", runs=[], facts=[], hypotheses=[], diagnosis=None
    )
    assert Investigation.model_validate(data).diagnosis is None


@pytest.mark.parametrize("diagnosis", [
    make_diagnosis(level="fault_area", hypothesis_ids=[], fault_area="proveedor"),
    make_diagnosis(level="ruled_out", hypothesis_ids=[], next_steps=["Repetir si vuelve"]),
])
def test_levels_without_cause(diagnosis):
    data = make_investigation(hypotheses=[], diagnosis=diagnosis)
    assert Investigation.model_validate(data).diagnosis.level == diagnosis["level"]


def test_probable_cause():
    data = make_investigation(
        hypotheses=[make_hypothesis(status="supported", confidence="medium")],
        diagnosis=make_diagnosis(level="probable_cause"),
    )
    assert Investigation.model_validate(data).diagnosis.level == "probable_cause"


def test_empty_result_can_give_a_fact():
    data = make_investigation(runs=[make_run(status="empty")])
    assert len(Investigation.model_validate(data).facts) == 1


# --- Reglas de cada modelo ---

def test_unknown_field_is_rejected():
    assert_rejected(Fact, make_fact(invented="x"), "Extra inputs")


def test_values_cannot_be_reassigned():
    fact = Fact.model_validate(make_fact())
    with pytest.raises(ValidationError, match="frozen"):
        fact.subject = "otro"


def test_date_needs_timezone():
    assert_rejected(Fact, make_fact(observed_at=datetime(2026, 12, 25)), "timezone")


def test_duration_cannot_be_negative():
    assert_rejected(ToolRun, make_run(duration_ms=-1), "greater than or equal")


@pytest.mark.parametrize("changes, message", [
    ({"confidence": "medium"}, "confianza alta"),
    ({"links": []}, "evidencia a favor"),
    ({"links": [make_link(relation="contradicts")]}, "evidencia a favor"),
])
def test_confirmed_hypothesis_needs_proof(changes, message):
    assert_rejected(Hypothesis, make_hypothesis(**changes), message)


@pytest.mark.parametrize("changes, message", [
    ({"hypothesis_ids": []}, "citar una hipótesis"),
    ({"level": "probable_cause", "hypothesis_ids": []}, "citar una hipótesis"),
    ({"level": "fault_area", "fault_area": "router"}, "no pueden citar"),
    ({"level": "fault_area", "hypothesis_ids": []}, "zona del fallo"),
    ({"level": "ruled_out", "hypothesis_ids": []}, "siguiente paso"),
])
def test_each_level_needs_its_data(changes, message):
    assert_rejected(Diagnosis, make_diagnosis(**changes), message)


# --- Reglas de la investigación completa ---

@pytest.mark.parametrize("changes, message", [
    # Referencias a cosas que no existen
    ({"facts": [make_fact(run_id="R9")]}, "consulta de un hecho"),
    ({"limitations": [{"run_id": "R9", "reason": "Sin permiso"}]}, "limitación"),
    ({"hypotheses": [make_hypothesis(links=[make_link(fact_id="F9")])]}, "evidencia"),
    ({"pending_checks": [{"hypothesis_id": "H9", "description": "x"}]}, "pendiente"),
    ({"diagnosis": make_diagnosis(hypothesis_ids=["H9"])}, "del diagnóstico"),
    # Identificadores repetidos
    ({"runs": [make_run(), make_run()]}, "repetidos en consultas"),
    ({"facts": [make_fact(), make_fact()]}, "repetidos en hechos"),
    ({"hypotheses": [make_hypothesis(), make_hypothesis()]}, "repetidos en hipótesis"),
    # Datos que no son de fiar
    ({"runs": [make_run(source="real")]}, "mezclar"),
    ({"runs": [make_run(status="denied")]}, "consulta que falló"),
    # Diagnóstico y estado que no concuerdan
    ({"diagnosis": None}, "completada"),
    ({"status": "running"}, "completada"),
])
def test_inconsistent_investigation_is_rejected(changes, message):
    assert_rejected(Investigation, make_investigation(**changes), message)


def test_level_1_needs_a_confirmed_hypothesis():
    data = make_investigation(hypotheses=[make_hypothesis(status="supported")])
    assert_rejected(Investigation, data, "nivel 1")


def test_level_2_rejects_a_discarded_hypothesis():
    data = make_investigation(
        hypotheses=[make_hypothesis(status="discarded")],
        diagnosis=make_diagnosis(level="probable_cause"),
    )
    assert_rejected(Investigation, data, "nivel 2")
