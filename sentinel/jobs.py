"""Las dos formas de investigar: leyendo el equipo o repitiendo un escenario.

Las dos cuentan lo mismo a quien las ejecuta (sentinel/runner.py), así que la página
no nota la diferencia: solo cambia de dónde salen los datos, y siempre se dice.
"""

import asyncio
from abc import ABC, abstractmethod
from collections.abc import Callable
from datetime import datetime

from .domain import (
    AnalysisMode,
    Fact,
    IncidentType,
    Investigation,
    InvestigationStatus,
    Limitation,
    Source,
    ToolRun,
)
from .evidence import conclude
from .events import EventType
from .incidents import PLANS
from .incidents.base import Request
from .scenarios import Scenario
from .tools.registry import Registry

# Avisa de algo: tipo de evento, agente y datos.
Report = Callable[..., object]

SIMULATED_PHASE_SECONDS = 1.3  # lo que dura cada fase final en una simulación


class Job(ABC):
    """El trabajo de una investigación."""

    source: Source
    phase_seconds: float
    tasks: dict[str, str]    # lo que dice la pantalla de cada agente mientras trabaja
    totals: dict[str, int]   # cuántas consultas hará, para calcular el progreso

    def __init__(self, id: str, description: str, incident_type: IncidentType,
                 started_at: datetime) -> None:
        self.id = id
        self.description = description
        self.incident_type = incident_type
        self.started_at = started_at

    @abstractmethod
    async def run_agent(self, agent: str, report: Report) -> None:
        """Hace las consultas de un agente y avisa de cada una."""

    @abstractmethod
    def finish(self, finished_at: datetime) -> Investigation:
        """La investigación terminada, con su diagnóstico."""

    def without_result(
        self, status: InvestigationStatus, finished_at: datetime | None = None
    ) -> Investigation:
        """La investigación sin terminar: no enseña nada que no se haya llegado a ver."""
        return Investigation(
            id=self.id,
            description=self.description,
            incident_type=self.incident_type,
            status=status,
            mode=AnalysisMode.RULES,
            source=self.source,
            started_at=self.started_at,
            finished_at=finished_at,
        )


# --- Datos reales ---

class RealJob(Job):
    """Consulta el equipo con las herramientas y saca la conclusión con el motor."""

    source = Source.REAL
    phase_seconds = 0  # no se espera para aparentar: las fases duran lo que duran

    def __init__(self, id: str, description: str, incident_type: IncidentType,
                 started_at: datetime, page: str | None) -> None:
        super().__init__(id, description, incident_type, started_at)
        self._plan = PLANS[incident_type](page)
        self._registry = Registry(page=page)
        self._runs: list[ToolRun] = []
        self._facts: list[Fact] = []
        self._limitations: list[Limitation] = []
        self.tasks = {agent: work.task for agent, work in self._plan.items()}
        self.totals = {agent: sum(map(len, work.groups)) for agent, work in self._plan.items()}

    async def run_agent(self, agent: str, report: Report) -> None:
        for group in self._plan[agent].groups:
            # Si se cancela, se cancelan todas las del grupo y se cierran sus procesos.
            async with asyncio.TaskGroup() as tasks:
                for request in group:
                    tasks.create_task(self._execute(agent, request, report))

    async def _execute(self, agent: str, request: Request, report: Report) -> None:
        report(EventType.TOOL_STARTED, agent, tool=request.tool)
        result = await self._registry.execute(request.tool, agent, request.params)
        self._runs.append(result.run)
        self._facts += result.facts
        if result.limitation:
            self._limitations.append(result.limitation)
        report_result(report, result.run, result.facts)

    def finish(self, finished_at: datetime) -> Investigation:
        result = conclude(self.incident_type, self._runs, self._facts, self._limitations)
        return Investigation(
            id=self.id,
            description=self.description,
            incident_type=self.incident_type,
            status=InvestigationStatus.COMPLETED,
            mode=AnalysisMode.RULES,
            source=self.source,
            started_at=self.started_at,
            finished_at=finished_at,
            runs=self._runs,
            facts=result.facts,
            hypotheses=result.hypotheses,
            pending_checks=result.pending_checks,
            limitations=result.limitations,
            diagnosis=result.diagnosis,
        )


# --- Datos simulados ---

class SimulatedJob(Job):
    """Repite un escenario, esperando lo que tardaría cada consulta."""

    source = Source.SIMULATED

    def __init__(self, id: str, description: str, scenario: Scenario,
                 started_at: datetime) -> None:
        super().__init__(id, description, scenario.incident_type, started_at)
        self.phase_seconds = SIMULATED_PHASE_SECONDS
        self._result = scenario.investigate(id, description, started_at)
        self.tasks = {agent: plan.task for agent, plan in scenario.agents.items()}
        self.totals = {agent: len(plan.steps) for agent, plan in scenario.agents.items()}

    async def run_agent(self, agent: str, report: Report) -> None:
        for run in self._result.runs:
            if run.agent != agent:
                continue
            report(EventType.TOOL_STARTED, agent, tool=run.tool)
            await asyncio.sleep(run.duration_ms / 1000)
            facts = [fact for fact in self._result.facts if fact.run_id == run.id]
            report_result(report, run, facts)

    def finish(self, finished_at: datetime) -> Investigation:
        return self._result.model_copy(update={"finished_at": finished_at})


# --- Ayuda ---

def report_result(report: Report, run: ToolRun, facts: list[Fact]) -> None:
    """Avisa de que una consulta ha terminado y de lo que ha encontrado."""
    report(
        EventType.TOOL_FINISHED,
        run.agent,
        tool=run.tool,
        status=run.status,
        duration_ms=run.duration_ms,
    )
    for fact in facts:
        report(EventType.EVIDENCE_ADDED, run.agent, fact=fact.model_dump(mode="json"))
