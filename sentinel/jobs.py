"""Las dos formas de investigar: leyendo el equipo o repitiendo un escenario.

Las dos cuentan lo mismo a quien las ejecuta (sentinel/runner.py), así que la página
no nota la diferencia: solo cambia de dónde salen los datos, y siempre se dice.
"""

import asyncio
from abc import ABC, abstractmethod
from datetime import datetime

from .agents import Agent, AgentResult, Budget, Report, RulePlanner, report_result
from .domain import (
    AnalysisMode,
    IncidentType,
    Investigation,
    InvestigationStatus,
    Source,
)
from .evidence import conclude
from .events import EventType
from .incidents import INCIDENTS, PLANS
from .scenarios import Scenario
from .tools.registry import Registry

SIMULATED_PHASE_SECONDS = 1.3  # lo que dura cada fase final en una simulación


class Job(ABC):
    """El trabajo de una investigación."""

    source: Source
    phase_seconds: float
    tasks: dict[str, str]    # lo que dice la pantalla de cada agente mientras trabaja
    totals: dict[str, int]   # cuántas consultas puede hacer, para el progreso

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
    """Los agentes consultan el equipo y el motor saca la conclusión."""

    source = Source.REAL
    phase_seconds = 0  # no se espera para aparentar: las fases duran lo que duran

    def __init__(self, id: str, description: str, incident_type: IncidentType,
                 started_at: datetime, page: str | None) -> None:
        super().__init__(id, description, incident_type, started_at)
        self._plan = PLANS[incident_type](page)
        self._registry = Registry(page=page)
        self._budget = Budget()
        self._found = AgentResult()  # lo de todos los agentes, junto
        self.tasks = {agent: work.task for agent, work in self._plan.items()}
        self.totals = {agent: sum(map(len, work.turns)) for agent, work in self._plan.items()}

    async def run_agent(self, agent: str, report: Report) -> None:
        planner = RulePlanner(self._plan[agent], INCIDENTS[self.incident_type].view)
        result = await Agent(agent, planner, self._registry, self._budget, report).run()
        self._found.runs.extend(result.runs)
        self._found.facts.extend(result.facts)
        self._found.limitations.extend(result.limitations)

    def finish(self, finished_at: datetime) -> Investigation:
        found = self._found
        result = conclude(self.incident_type, found.runs, found.facts, found.limitations)
        return Investigation(
            id=self.id,
            description=self.description,
            incident_type=self.incident_type,
            status=InvestigationStatus.COMPLETED,
            mode=AnalysisMode.RULES,
            source=self.source,
            started_at=self.started_at,
            finished_at=finished_at,
            runs=found.runs,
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
