"""El motor: aplica las reglas, ordena las causas y elige el nivel de respuesta.

Con los mismos hechos da siempre el mismo resultado. Baja por los cuatro niveles y
se queda en el primero que puede demostrar.
"""

from collections import defaultdict
from dataclasses import dataclass, field

from ..domain import (
    Diagnosis,
    EvidenceLink,
    Fact,
    Hypothesis,
    HypothesisStatus,
    IncidentType,
    Limitation,
    PendingCheck,
    ResponseLevel,
    Severity,
    ToolRun,
)
from ..incidents import INCIDENTS
from ..incidents.base import Cause, Incident, View
from .confidence import judge

ALIVE = (HypothesisStatus.CONFIRMED, HypothesisStatus.SUPPORTED, HypothesisStatus.PROPOSED)
SEVERITIES = list(Severity)  # de menos a más grave


@dataclass(frozen=True)
class Conclusion:
    """Lo que el motor añade a una investigación."""

    facts: list[Fact]
    diagnosis: Diagnosis
    hypotheses: list[Hypothesis] = field(default_factory=list)
    pending_checks: list[PendingCheck] = field(default_factory=list)
    limitations: list[Limitation] = field(default_factory=list)


@dataclass(frozen=True)
class _Candidate:
    """Una causa con lo que se ha decidido de ella."""

    cause: Cause
    hypothesis: Hypothesis


def conclude(
    incident_type: IncidentType,
    runs: list[ToolRun],
    facts: list[Fact],
    limitations: list[Limitation],
) -> Conclusion:
    incident = INCIDENTS[incident_type]
    view = incident.view(facts)

    candidates = _weigh(incident, view, runs)
    main = _choose(candidates)
    area = view.broken_area()
    if main and area and not main[0].cause.stops:
        main = []  # si algo está cortado, que otra parte vaya lenta no lo explica
    candidates = _explain_the_rest(candidates, main)

    facts = _mark_relevant(facts, main)
    good = [fact.id for fact in facts if not fact.relevant and view.is_good(fact)]

    if main:
        diagnosis = _diagnose_cause(view, main, good)
        extra = [c.cause.unknown for c in main if c.cause.unknown]
    elif area:
        diagnosis = _diagnose_area(area, good)
        extra = [Limitation(subject="El motivo", reason="Los datos no apuntan a una sola causa.")]
    else:
        diagnosis = _diagnose_works(incident, view, good)
        # Si queda algo raro que ninguna causa explica, no se esconde.
        strange = [Limitation(subject=f.label, reason=f.text) for f in facts if f.relevant]
        extra = [*strange, *incident.works_unknown] if facts else []

    return Conclusion(
        facts=facts,
        diagnosis=diagnosis,
        hypotheses=[c.hypothesis for c in candidates],
        pending_checks=[
            PendingCheck(hypothesis_id=c.hypothesis.id, description=c.cause.pending)
            for c in main
            if c.hypothesis.status is not HypothesisStatus.CONFIRMED
        ],
        limitations=_merge([*limitations, *extra], nothing_read=not facts),
    )


def _merge(limitations: list[Limitation], nothing_read: bool) -> list[Limitation]:
    """Quita las repetidas: la misma prueba puede fallar con varios destinos."""
    unique = list({(item.subject, item.reason): item for item in reversed(limitations)}.values())
    unique.reverse()
    # Si no se ha podido leer nada y siempre por lo mismo, basta con decirlo una vez.
    if nothing_read and len({item.reason for item in unique}) == 1:
        return [unique[0].model_copy(update={"subject": "Todas las consultas"})]
    return unique


# --- 1. Aplicar las reglas y valorar cada causa ---

def _weigh(incident: Incident, view: View, runs: list[ToolRun]) -> list[_Candidate]:
    links: dict[str, list[EvidenceLink]] = defaultdict(list)
    proposed: set[str] = set()
    for rule in incident.rules:
        for signal in rule.check(view):
            if signal.relation == "supports" and not signal.consequence:
                proposed.add(signal.cause)
            links[signal.cause].append(
                EvidenceLink(
                    fact_id=signal.fact.id,
                    relation=signal.relation,
                    strength=signal.strength,
                    rule_id=rule.id,
                    explanation=signal.explanation,
                )
            )

    tool_of_run = {run.id: run.tool for run in runs}
    tools = {fact.id: tool_of_run[fact.run_id] for fact in view.facts}
    candidates = []
    # Descartar una causa que nadie había propuesto no aporta nada.
    for number, name in enumerate((n for n in incident.causes if n in proposed), start=1):
        cause = incident.causes[name]
        proven = cause.confirmed_by is not None and cause.confirmed_by(view)
        verdict = judge(links[name], tools, proven)
        candidates.append(_Candidate(cause, Hypothesis(
            id=f"H{number}",
            title=cause.title,
            origin="rule",
            status=verdict.status,
            confidence=verdict.confidence,
            confidence_reason=verdict.reason,
            links=links[name],
        )))
    return candidates


# --- 2. Elegir la que manda ---

def _choose(candidates: list[_Candidate]) -> list[_Candidate]:
    """La causa principal. Son varias solo si empatan."""
    alive = [c for c in candidates if c.hypothesis.status in ALIVE]
    if not alive:
        return []

    # Primero, las que cortan la conexión. Después, la más cercana al equipo.
    def rank(candidate: _Candidate) -> tuple[bool, int, int]:
        cause, status = candidate.cause, candidate.hypothesis.status
        return not cause.stops, cause.order, ALIVE.index(status)

    first = min(rank(c) for c in alive)
    return [c for c in alive if rank(c) == first]


def _explain_the_rest(
    candidates: list[_Candidate], main: list[_Candidate]
) -> list[_Candidate]:
    """Si una causa explica a otra, la segunda deja de estar respaldada: sin router no hay DNS."""
    if not main:
        return candidates
    chosen = main[0].cause
    result = []
    for c in candidates:
        if c.cause.order > chosen.order and c.hypothesis.status in ALIVE:
            c = _Candidate(c.cause, c.hypothesis.model_copy(update={
                "status": HypothesisStatus.PROPOSED,
                "confidence": "low",
                "confidence_reason": f"Baja: ya lo explica otra causa: {chosen.title}.",
            }))
        result.append(c)
    return result


def _mark_relevant(facts: list[Fact], main: list[_Candidate]) -> list[Fact]:
    """Lo que apoya la causa principal es relevante, aunque por separado fuera normal."""
    used = {
        link.fact_id
        for c in main
        for link in c.hypothesis.links
        if link.relation == "supports" and link.strength != "weak"
    }
    return [
        fact.model_copy(update={"relevant": True}) if fact.id in used else fact for fact in facts
    ]


# --- 3. Escribir el diagnóstico ---

def _area_title(area: str) -> str:
    # "El router" pasa a "el router", pero "Windows" se queda igual.
    if not area.startswith("Windows"):
        area = area[0].lower() + area[1:]
    return f"El fallo parece estar en {area}"


def _diagnose_cause(view: View, main: list[_Candidate], good: list[str]) -> Diagnosis:
    """Niveles 1, 2 y 3: hay una causa, o al menos se sabe dónde está."""
    cause, status = main[0].cause, main[0].hypothesis.status
    severity = max((c.cause for c in main), key=lambda c: SEVERITIES.index(c.severity))
    common = {
        "severity": severity.severity,
        "severity_reason": severity.severity_reason,
        "next_steps": list(dict.fromkeys(step for c in main for step in c.cause.next_steps)),
        "ruled_out": good,
    }

    # Solo hay indicios, o el motivo no se puede ver desde el equipo.
    if cause.only_area or status is HypothesisStatus.PROPOSED:
        return Diagnosis(
            level=ResponseLevel.FAULT_AREA,
            title=cause.title if cause.only_area else _area_title(cause.area),
            summary=cause.summary,
            fault_area=cause.area,
            **common,
        )

    if len(main) > 1:
        titles = [c.cause.title for c in main]
        common |= {
            "title": "Hay dos causas posibles" if len(main) == 2 else "Hay varias causas posibles",
            "summary": ". O bien: ".join(titles) + ".",
            "detail": " ".join(c.cause.detail for c in main),
        }
    else:
        common |= {"title": cause.title, "summary": cause.summary, "detail": cause.detail}

    confirmed = status is HypothesisStatus.CONFIRMED
    return Diagnosis(
        level=ResponseLevel.CONFIRMED_CAUSE if confirmed else ResponseLevel.PROBABLE_CAUSE,
        hypothesis_ids=[c.hypothesis.id for c in main],
        proof=cause.proof if confirmed else None,
        metrics=cause.metrics(view),
        **common,
    )


def _diagnose_area(area: str, good: list[str]) -> Diagnosis:
    """Nivel 3 sin causa: algo falla, pero las pruebas se contradicen."""
    return Diagnosis(
        level=ResponseLevel.FAULT_AREA,
        title=_area_title(area),
        summary="Se sabe qué parte falla, pero las comprobaciones no apuntan a una sola causa.",
        severity=Severity.HIGH,
        severity_reason="Alto: una parte de la conexión no funciona.",
        fault_area=area,
        next_steps=[
            "Repetir el diagnóstico dentro de unos minutos.",
            "Comprobar si les ocurre lo mismo a otros equipos de la casa.",
        ],
        ruled_out=good,
    )


def _diagnose_works(incident: Incident, view: View, good: list[str]) -> Diagnosis:
    """Nivel 4. Solo se dice que todo funciona si se ha comprobado lo necesario."""
    steps = list(incident.works_steps)
    if not view.facts:
        coverage = "none"
        title = "No se ha podido revisar el equipo"
        summary = "Ninguna consulta ha dado resultado, así que no se sabe si hay una avería."
        steps = [
            "Cerrar SENTINEL, abrirlo otra vez y repetir el diagnóstico.",
            "Si el equipo es de una empresa, preguntar a quien lo administra.",
        ]
    elif view.all_works():
        coverage = "full"
        title, summary = incident.works_title, incident.works_summary
    else:
        coverage = "partial"
        title = "No se ha encontrado la avería"
        summary = "No se ha visto ningún fallo claro, pero no se ha podido mirar todo."
    return Diagnosis(
        level=ResponseLevel.RULED_OUT,
        coverage=coverage,
        title=title,
        summary=summary,
        next_steps=steps,
        ruled_out=good,
    )
