"""Escenarios: averías simuladas que se guardan en scenarios/*.json.

Cada una dice qué consulta cada agente, qué encuentra y a qué conclusión se llega.
En la FASE 3 la conclusión la sacará el motor de evidencias a partir de los hechos.
"""

from datetime import datetime, timedelta
from pathlib import Path
from typing import Literal

from pydantic import Field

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

FOLDER = Path(__file__).resolve().parent.parent / "scenarios"


# --- Lo que hay en cada archivo ---

class Step(Strict):
    """Una consulta simulada y los hechos que da."""

    tool: str                           # nombre en el catálogo: "net.resolve_dns"...
    duration_ms: int = Field(ge=0)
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
    diagnosis: Diagnosis

    def investigate(self, id: str, description: str, started_at: datetime) -> Investigation:
        """Devuelve la investigación terminada. Al crearla se comprueban todas sus reglas."""
        runs: list[ToolRun] = []
        facts: list[Fact] = []
        finished_at = started_at
        for agent, plan in self.agents.items():
            # Los agentes trabajan a la vez: todos empiezan en el mismo momento.
            now = started_at
            for step in plan.steps:
                run = ToolRun(
                    id=f"R{len(runs) + 1}",
                    tool=step.tool,
                    agent=agent,
                    status=ToolStatus.OK,
                    source=Source.SIMULATED,
                    started_at=now,
                    duration_ms=step.duration_ms,
                )
                now += timedelta(milliseconds=step.duration_ms)
                runs.append(run)
                facts += [
                    Fact(**content.model_dump(), run_id=run.id, observed_at=now)
                    for content in step.facts
                ]
            finished_at = max(finished_at, now)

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
            facts=facts,
            hypotheses=self.hypotheses,
            pending_checks=self.pending_checks,
            limitations=self.limitations,
            diagnosis=self.diagnosis,
        )


# --- Leer un escenario ---

def load_scenario(name: str) -> Scenario:
    # El nombre llega desde la página: solo vale si es uno de los archivos que hay.
    # Así no se puede usar para leer otra carpeta del equipo.
    files = {file.stem: file for file in FOLDER.glob("*.json")}
    if name not in files:
        raise ValueError(f"no existe el escenario {name!r}")
    return Scenario.model_validate_json(files[name].read_text(encoding="utf-8"))
