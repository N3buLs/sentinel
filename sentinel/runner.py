"""Ejecuta las investigaciones en segundo plano, para que la ventana no se congele.

De momento reproduce un escenario simulado. Los agentes reales llegan en la FASE 3
y mandarán estos mismos eventos.
"""

import asyncio
import logging
import threading
from collections.abc import Callable
from datetime import UTC, datetime
from itertools import count

from .domain import Investigation, InvestigationStatus
from .events import Event, EventLog, EventType
from .scenarios import Scenario, load_scenario

logger = logging.getLogger(__name__)

# Lo que se hace después de consultar, en orden, y lo que dura cada parte en la simulación.
FINAL_PHASES = ("correlating", "evaluating", "reporting")
PHASE_SECONDS = 1.3


# --- Una investigación ---

class _Run:
    """Una investigación con su propio hilo."""

    def __init__(
        self, id: str, description: str, scenario: Scenario, listener: Callable[[Event], None]
    ) -> None:
        self.log = EventLog(id, listener)
        self._scenario = scenario
        # El escenario ya trae el final. Hasta que acabe solo se enseña que está en marcha.
        self._result = scenario.investigate(id, description, datetime.now(UTC))
        self.investigation = self._without_result(InvestigationStatus.RUNNING)
        self._loop = asyncio.new_event_loop()
        self._task = self._loop.create_task(self._investigate())
        # daemon: si se cierra la aplicación, este hilo no la deja abierta.
        threading.Thread(target=self._work, name=id, daemon=True).start()

    def cancel(self) -> None:
        try:
            self._loop.call_soon_threadsafe(self._task.cancel)
        except RuntimeError:
            pass  # ya había terminado

    def _without_result(
        self, status: InvestigationStatus, finished_at: datetime | None = None
    ) -> Investigation:
        """La investigación con otro estado y sin nada de lo que no se ha llegado a ver."""
        known = {"id", "description", "incident_type", "mode", "source", "started_at"}
        data = self._result.model_dump(include=known)
        return Investigation(**data, status=status, finished_at=finished_at)

    def _work(self) -> None:
        """Lo que hace el hilo: investigar y contar siempre cómo ha acabado."""
        # La investigación se guarda antes de avisar: la página la pide al recibir el aviso.
        try:
            self._loop.run_until_complete(self._task)
        except asyncio.CancelledError:
            self.investigation = self._without_result(
                InvestigationStatus.CANCELLED, datetime.now(UTC)
            )
            self.log.add(EventType.INVESTIGATION_CANCELLED)
        except Exception:
            # El detalle del error va al registro; a la página solo le llega que ha fallado.
            logger.exception("La investigación ha fallado")
            self.investigation = self._without_result(
                InvestigationStatus.FAILED, datetime.now(UTC)
            )
            self.log.add(EventType.INVESTIGATION_FAILED)
        else:
            self.investigation = self._result.model_copy(
                update={"finished_at": datetime.now(UTC)}
            )
            self.log.add(EventType.INVESTIGATION_FINISHED)
        finally:
            self._loop.close()

    async def _investigate(self) -> None:
        agents = self._scenario.agents
        # La página necesita saber cuántas consultas hay para calcular el progreso.
        self.log.add(
            EventType.INVESTIGATION_STARTED,
            tools={agent: len(plan.steps) for agent, plan in agents.items()},
        )
        # Los agentes trabajan a la vez. Si uno falla, se paran los demás.
        async with asyncio.TaskGroup() as group:
            for agent, plan in agents.items():
                group.create_task(self._run_agent(agent, plan.task))

        for phase in FINAL_PHASES:
            self.log.add(EventType.INVESTIGATION_PHASE, phase=phase)
            await asyncio.sleep(PHASE_SECONDS)

    async def _run_agent(self, agent: str, task: str) -> None:
        self.log.add(EventType.AGENT_STARTED, agent, task=task)
        for run in self._result.runs:
            if run.agent != agent:
                continue
            self.log.add(EventType.TOOL_STARTED, agent, tool=run.tool)
            await asyncio.sleep(run.duration_ms / 1000)
            self.log.add(
                EventType.TOOL_FINISHED,
                agent,
                tool=run.tool,
                status=run.status,
                duration_ms=run.duration_ms,
            )
            for fact in self._result.facts:
                if fact.run_id == run.id:
                    self.log.add(EventType.EVIDENCE_ADDED, agent, fact=fact.model_dump(mode="json"))
        self.log.add(EventType.AGENT_FINISHED, agent)


# --- Todas las investigaciones ---

class Runner:
    """Empieza, cancela y consulta investigaciones. Solo hay una en marcha a la vez."""

    def __init__(self, listener: Callable[[Event], None]) -> None:
        self._listener = listener
        self._runs: dict[str, _Run] = {}
        self._numbers = count(1)

    def start(self, description: str, scenario_name: str) -> str:
        scenario = load_scenario(scenario_name)
        self.cancel_all()
        id = f"INV-{next(self._numbers):04d}"
        self._runs[id] = _Run(id, description, scenario, self._listener)
        return id

    def cancel(self, id: str) -> None:
        self._find(id).cancel()

    def cancel_all(self) -> None:
        for run in self._runs.values():
            run.cancel()

    def events(self, id: str, since: int) -> list[Event]:
        return self._find(id).log.since(since)

    def investigation(self, id: str) -> Investigation:
        return self._find(id).investigation

    def _find(self, id: str) -> _Run:
        if id not in self._runs:
            raise ValueError(f"no existe la investigación {id!r}")
        return self._runs[id]
