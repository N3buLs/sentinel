"""El trabajo de una investigación: los agentes consultan el equipo y el motor concluye.

Quién lo ejecuta, y cómo se cancela, está en sentinel/runner.py.
"""

from datetime import UTC, datetime

from .agents import AgentResult, AiHelper, Budget, Orchestrator, Report
from .domain import (
    AnalysisMode,
    IncidentType,
    Investigation,
    InvestigationStatus,
    Limitation,
    Source,
)
from .evidence import Conclusion, conclude
from .incidents import INCIDENTS, PLANS
from .tools.registry import Registry


class Job:
    """Una investigación, de principio a fin."""

    def __init__(self, id: str, description: str, incident_type: IncidentType,
                 started_at: datetime, page: str | None, ai: AiHelper | None = None) -> None:
        self.id = id
        self.description = description
        self.incident_type = incident_type
        self.started_at = started_at
        self._tasks = PLANS[incident_type].first(page)
        self._registry = Registry(page=page)
        self._ai = ai  # None: solo reglas
        self._found = AgentResult()  # lo de todos los agentes, junto
        # Cuántas consultas puede hacer cada agente, para el progreso
        self.totals = {task.agent: len(task.requests) for task in self._tasks}

    async def investigate(self, report: Report) -> None:
        orchestrator = Orchestrator(
            self._tasks,
            PLANS[self.incident_type],
            INCIDENTS[self.incident_type].view,
            self._registry,
            Budget(),
            report,
        )
        self._found = await orchestrator.run()
        if self._ai:
            # Primero las reglas. La IA solo entra si no han dejado clara la causa.
            await self._ai.check_type(self.description, self.incident_type)
            result = self._conclude()
            options = await self._ai.propose(
                result.facts, result.diagnosis, orchestrator.options()
            )
            if options:
                await orchestrator.extra(options, self._found)

    def _conclude(self) -> Conclusion:
        found = self._found
        return conclude(self.incident_type, found.runs, found.facts, found.limitations)

    async def finish(self) -> Investigation:
        found, result = self._found, self._conclude()
        notes = None
        failed: list[Limitation] = []
        if self._ai:
            await self._ai.explain(result.diagnosis)
            notes = self._ai.notes()
            failed = self._ai.limitations()
        return Investigation(
            id=self.id,
            description=self.description,
            incident_type=self.incident_type,
            status=InvestigationStatus.COMPLETED,
            mode=AnalysisMode.LOCAL_AI if notes else AnalysisMode.RULES,
            source=Source.REAL,
            started_at=self.started_at,
            finished_at=datetime.now(UTC),
            runs=found.runs,
            facts=result.facts,
            hypotheses=result.hypotheses,
            pending_checks=result.pending_checks,
            limitations=[*result.limitations, *failed],
            diagnosis=result.diagnosis,
            ai=notes,
        )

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
            source=Source.REAL,
            started_at=self.started_at,
            finished_at=finished_at,
        )
