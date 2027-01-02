"""La investigación completa y su diagnóstico final."""

from collections.abc import Iterable
from enum import StrEnum
from typing import Literal, Self

from pydantic import AwareDatetime, Field, model_validator

from .base import Strict
from .evidence import Hypothesis, HypothesisStatus, PendingCheck
from .facts import Fact, Limitation, Source, ToolRun, ToolStatus


# --- Valores permitidos ---

class ResponseLevel(StrEnum):
    """Los cuatro niveles de respuesta, del más preciso al menos."""

    CONFIRMED_CAUSE = "confirmed_cause"  # 1. qué falla, con su prueba
    PROBABLE_CAUSE = "probable_cause"    # 2. lo más respaldado
    FAULT_AREA = "fault_area"            # 3. dónde está el fallo
    RULED_OUT = "ruled_out"              # 4. qué está bien y qué hacer ahora


class IncidentType(StrEnum):
    """Los cinco tipos de problema. Primero funcionan los dos primeros."""

    CONNECTIVITY = "connectivity"
    PERFORMANCE = "performance"
    APPLICATIONS = "applications"
    RESTARTS = "restarts"
    OTHER = "other"


class InvestigationStatus(StrEnum):
    RUNNING = "running"
    COMPLETED = "completed"
    CANCELLED = "cancelled"
    FAILED = "failed"


class AnalysisMode(StrEnum):
    """Quién decide el siguiente paso. La pantalla siempre lo dice."""

    RULES = "rules"
    LOCAL_AI = "local_ai"


class Severity(StrEnum):
    """Cuánto afecta el problema a la persona."""

    LOW = "low"
    MODERATE = "moderate"
    HIGH = "high"
    CRITICAL = "critical"


# --- Diagnóstico ---

class Metric(Strict):
    """Una cifra destacada de la causa: "Espera del DNS: 4 s"."""

    kind: Literal["cpu", "impact", "signal", "time"]
    name: str
    value: str


class Diagnosis(Strict):
    """Respuesta final. La escribe el motor de evidencias, nunca la IA."""

    level: ResponseLevel
    title: str
    summary: str
    next_steps: list[str] = Field(min_length=1)         # qué puede hacer la persona
    ruled_out: list[str] = Field(default_factory=list)  # hechos que demuestran lo que está bien

    # Cuánto se ha podido mirar. Sin "full" no se puede decir que todo funciona.
    coverage: Literal["full", "partial", "none"] = "full"

    # Niveles 1, 2 y 3: hay un problema
    severity: Severity | None = None
    severity_reason: str | None = None
    fault_area: str | None = None  # solo en el nivel 3: "router", "proveedor"...

    # Niveles 1 y 2: además se conoce una causa
    hypothesis_ids: list[str] = Field(default_factory=list)
    detail: str | None = None
    proof: str | None = None       # solo en el nivel 1: la prueba que lo demuestra
    metrics: list[Metric] = Field(default_factory=list)

    @model_validator(mode="after")
    def _level_has_its_data(self) -> Self:
        # Cada nivel tiene que traer lo que promete.
        names_cause = self.level in (
            ResponseLevel.CONFIRMED_CAUSE,
            ResponseLevel.PROBABLE_CAUSE,
        )
        if names_cause and not self.hypothesis_ids:
            raise ValueError("los niveles 1 y 2 tienen que citar una hipótesis")
        if not names_cause and self.hypothesis_ids:
            raise ValueError("los niveles 3 y 4 no pueden citar una causa")
        if names_cause and not self.detail:
            raise ValueError("los niveles 1 y 2 tienen que explicar la causa")
        if self.level is ResponseLevel.CONFIRMED_CAUSE and not self.proof:
            raise ValueError("el nivel 1 tiene que decir qué prueba lo demuestra")
        if self.level is ResponseLevel.FAULT_AREA and not self.fault_area:
            raise ValueError("el nivel 3 tiene que decir la zona del fallo")

        # Sin avería no hay gravedad; con avería hay que decirla y explicarla.
        if self.level is ResponseLevel.RULED_OUT:
            if self.severity:
                raise ValueError("el nivel 4 no puede tener gravedad")
        elif not (self.severity and self.severity_reason):
            raise ValueError("los niveles 1, 2 y 3 tienen que explicar la gravedad")
        return self


# --- Lo que añade la IA local ---

class AiNotes(Strict):
    """Va aparte del diagnóstico: la IA no puede cambiarlo ni confirmarlo."""

    model: str
    explanation: str | None = None              # el resultado con palabras sencillas
    suggested_type: IncidentType | None = None  # si lo escrito parece otro tipo de problema


# --- Investigación ---

def _check_unique(name: str, ids: list[str]) -> None:
    if len(ids) != len(set(ids)):
        raise ValueError(f"hay identificadores repetidos en {name}")


def _check_known(name: str, used: Iterable[str], known: Iterable[str]) -> None:
    missing = set(used) - set(known)
    if missing:
        raise ValueError(f"{name}: no existe {', '.join(sorted(missing))}")


class Investigation(Strict):
    """Agrupa todo lo de un caso y comprueba que las piezas encajan entre sí."""

    id: str
    description: str = Field(min_length=1, max_length=300)  # lo que ha escrito el usuario
    incident_type: IncidentType
    status: InvestigationStatus
    mode: AnalysisMode
    source: Source
    started_at: AwareDatetime
    finished_at: AwareDatetime | None = None
    runs: list[ToolRun] = Field(default_factory=list)
    facts: list[Fact] = Field(default_factory=list)
    hypotheses: list[Hypothesis] = Field(default_factory=list)
    pending_checks: list[PendingCheck] = Field(default_factory=list)
    limitations: list[Limitation] = Field(default_factory=list)
    diagnosis: Diagnosis | None = None
    ai: AiNotes | None = None  # solo si se ha usado y ha contestado

    @model_validator(mode="after")
    def _references_exist(self) -> Self:
        # Nadie puede citar una consulta, un hecho o una hipótesis que no existe.
        runs = [run.id for run in self.runs]
        facts = [fact.id for fact in self.facts]
        hypotheses = [hypothesis.id for hypothesis in self.hypotheses]
        _check_unique("consultas", runs)
        _check_unique("hechos", facts)
        _check_unique("hipótesis", hypotheses)

        links = [link.fact_id for h in self.hypotheses for link in h.links]
        _check_known("consulta de un hecho", (f.run_id for f in self.facts), runs)
        _check_known(
            "consulta de una limitación",
            (x.run_id for x in self.limitations if x.run_id),
            runs,
        )
        _check_known("hecho de una evidencia", links, facts)
        _check_known(
            "hipótesis de una prueba pendiente",
            (check.hypothesis_id for check in self.pending_checks),
            hypotheses,
        )
        if self.diagnosis:
            _check_known("hipótesis del diagnóstico", self.diagnosis.hypothesis_ids, hypotheses)
            _check_known("hecho descartado", self.diagnosis.ruled_out, facts)
        return self

    @model_validator(mode="after")
    def _mode_is_honest(self) -> Self:
        if (self.mode is AnalysisMode.LOCAL_AI) != (self.ai is not None):
            raise ValueError("el modo IA local existe solo si la IA ha contestado")
        return self

    @model_validator(mode="after")
    def _data_is_honest(self) -> Self:
        # Los datos simulados y los reales nunca se mezclan.
        if any(run.source is not self.source for run in self.runs):
            raise ValueError("no se pueden mezclar datos reales y simulados")

        # Una consulta que falló no puede dar hechos. Una vacía sí: "no hay errores".
        readable = {
            run.id for run in self.runs if run.status in (ToolStatus.OK, ToolStatus.EMPTY)
        }
        if any(fact.run_id not in readable for fact in self.facts):
            raise ValueError("un hecho no puede salir de una consulta que falló")
        return self

    @model_validator(mode="after")
    def _diagnosis_is_proven(self) -> Self:
        # Solo hay diagnóstico cuando la investigación termina bien.
        completed = self.status is InvestigationStatus.COMPLETED
        if completed != (self.diagnosis is not None):
            raise ValueError("el diagnóstico existe solo si la investigación está completada")
        if self.diagnosis is None:
            return self

        # La causa tiene que estar tan demostrada como dice el nivel.
        cited = [h.status for h in self.hypotheses if h.id in self.diagnosis.hypothesis_ids]
        level = self.diagnosis.level
        if level is ResponseLevel.CONFIRMED_CAUSE and HypothesisStatus.CONFIRMED not in cited:
            raise ValueError("el nivel 1 exige una hipótesis confirmada")
        if level is ResponseLevel.PROBABLE_CAUSE and any(
            status is not HypothesisStatus.SUPPORTED for status in cited
        ):
            raise ValueError("el nivel 2 exige hipótesis respaldadas")

        # Una causa sin confirmar siempre dice qué falta para confirmarla.
        checked = {check.hypothesis_id for check in self.pending_checks}
        if level is ResponseLevel.PROBABLE_CAUSE and not checked & set(self.diagnosis.hypothesis_ids):
            raise ValueError("el nivel 2 tiene que decir qué falta para confirmar la causa")
        return self
