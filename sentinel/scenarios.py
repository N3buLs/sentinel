"""Escenarios: averías simuladas que se guardan en scenarios/*.json.

Hay dos clases:
- Las que resuelve el motor de evidencias: guardan lo que habría contestado Windows
  ("rows") y pasan por las mismas lecturas y las mismas reglas que los datos reales.
- Las escritas a mano, con sus hechos y su conclusión, porque sus reglas aún no existen.
"""

from datetime import datetime, timedelta
from itertools import count
from pathlib import Path
from typing import Any, Literal, Self

from pydantic import Field, model_validator

from .domain import (
    AnalysisMode,
    Diagnosis,
    Fact,
    FactContent,
    Hypothesis,
    IncidentType,
    Investigation,
    InvestigationStatus,
    Limitation,
    PendingCheck,
    Source,
    ToolRun,
    ToolStatus,
)
from .domain.base import Strict
from .evidence import Conclusion, conclude
from .tools.catalog import CATALOG
from .tools.registry import make_facts, make_limitation

FOLDER = Path(__file__).resolve().parent.parent / "scenarios"


# --- Lo que hay en cada archivo ---

class Step(Strict):
    """Una consulta simulada y lo que da: resultados para el motor o hechos escritos a mano."""

    tool: str                           # nombre en el catálogo: "net.resolve_dns"...
    duration_ms: int = Field(ge=0)
    params: dict[str, Any] = Field(default_factory=dict)
    rows: list[dict[str, Any]] | None = None
    # Solo si la consulta no sale bien. En los demás casos se sabe por los resultados.
    status: Literal["denied", "timeout", "failed"] | None = None
    facts: list[FactContent] = Field(default_factory=list)


class AgentPlan(Strict):
    """El trabajo de un agente."""

    task: str                           # lo que dice la pantalla mientras trabaja
    steps: list[Step] = Field(min_length=1)


class Scenario(Strict):
    incident_type: IncidentType
    agents: dict[Literal["system", "event", "network"], AgentPlan] = Field(min_length=1)
    hypotheses: list[Hypothesis] = Field(default_factory=list)
    pending_checks: list[PendingCheck] = Field(default_factory=list)
    limitations: list[Limitation] = Field(default_factory=list)
    diagnosis: Diagnosis | None = None  # sin él, decide el motor

    @model_validator(mode="after")
    def _one_kind_only(self) -> Self:
        by_hand = self.diagnosis is not None
        if any((step.rows is None) != by_hand for plan in self.agents.values() for step in plan.steps):
            raise ValueError("un escenario lleva resultados o conclusión escrita, no las dos cosas")
        return self

    def investigate(self, id: str, description: str, started_at: datetime) -> Investigation:
        """Devuelve la investigación terminada. Al crearla se comprueban todas sus reglas."""
        runs: list[ToolRun] = []
        facts: list[Fact] = []
        limitations = list(self.limitations)
        numbers = count(1)
        finished_at = started_at
        for agent, plan in self.agents.items():
            # Los agentes trabajan a la vez: todos empiezan en el mismo momento.
            now = started_at
            for step in plan.steps:
                run = ToolRun(
                    id=f"R{len(runs) + 1}",
                    tool=step.tool,
                    agent=agent,
                    params=step.params,
                    status=step.status
                    or (ToolStatus.EMPTY if step.rows == [] else ToolStatus.OK),
                    source=Source.SIMULATED,
                    started_at=now,
                    duration_ms=step.duration_ms,
                )
                now += timedelta(milliseconds=step.duration_ms)
                runs.append(run)
                if step.status:
                    limitations.append(make_limitation(CATALOG[step.tool], run))
                elif step.rows is None:
                    facts += [
                        Fact(**content.model_dump(), run_id=run.id, observed_at=now)
                        for content in step.facts
                    ]
                else:
                    spec = CATALOG[step.tool]
                    rows = [spec.row.model_validate(row) for row in step.rows]
                    facts += make_facts(spec, rows, run.id, now, numbers)
            finished_at = max(finished_at, now)

        if self.diagnosis:
            result = Conclusion(
                facts, self.diagnosis, self.hypotheses, self.pending_checks, limitations
            )
        else:
            result = conclude(self.incident_type, runs, facts, limitations)

        return Investigation(
            id=id,
            description=description,
            incident_type=self.incident_type,
            status=InvestigationStatus.COMPLETED,
            mode=AnalysisMode.RULES,
            source=Source.SIMULATED,
            started_at=started_at,
            finished_at=finished_at,
            runs=runs,
            facts=result.facts,
            hypotheses=result.hypotheses,
            pending_checks=result.pending_checks,
            limitations=result.limitations,
            diagnosis=result.diagnosis,
        )


# --- Leer un escenario ---

def load_scenario(name: str) -> Scenario:
    # El nombre llega desde la página: solo vale si es uno de los archivos que hay.
    # Así no se puede usar para leer otra carpeta del equipo.
    files = {file.stem: file for file in FOLDER.glob("*.json")}
    if name not in files:
        raise ValueError(f"no existe el escenario {name!r}")
    return Scenario.model_validate_json(files[name].read_text(encoding="utf-8"))
