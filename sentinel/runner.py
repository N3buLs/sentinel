"""Ejecuta las investigaciones en segundo plano, para que la ventana no se congele.

Conectividad lee el equipo de verdad. Rendimiento todavía repite un escenario simulado.
"""

import asyncio
import logging
import threading
from collections.abc import Callable
from datetime import UTC, datetime
from itertools import count

from .domain import IncidentType, Investigation, InvestigationStatus
from .events import Event, EventLog, EventType
from .incidents import PLANS
from .jobs import Job, RealJob, SimulatedJob
from .scenarios import load_scenario
from .tools.page import clean_page

logger = logging.getLogger(__name__)

# Lo que se hace después de consultar, en orden.
FINAL_PHASES = ("correlating", "evaluating", "reporting")

# Lo que todavía no lee el equipo, con el escenario que se enseña mientras tanto.
SIMULATED = {IncidentType.PERFORMANCE: "cpu"}


# --- Una investigación ---

class _Run:
    """Una investigación con su propio hilo."""

    def __init__(self, job: Job, listener: Callable[[Event], None]) -> None:
        self.log = EventLog(job.id, listener)
        self._job = job
        self.investigation = job.without_result(InvestigationStatus.RUNNING)
        self._loop = asyncio.new_event_loop()
        self._task = self._loop.create_task(self._investigate())
        # daemon: si se cierra la aplicación, este hilo no la deja abierta.
        self._thread = threading.Thread(target=self._work, name=job.id, daemon=True)
        self._thread.start()

    def cancel(self) -> None:
        try:
            self._loop.call_soon_threadsafe(self._task.cancel)
        except RuntimeError:
            pass  # ya había terminado

    def wait(self, seconds: float) -> None:
        self._thread.join(seconds)

    def _work(self) -> None:
        """Lo que hace el hilo: investigar y contar siempre cómo ha acabado."""
        # La investigación se guarda antes de avisar: la página la pide al recibir el aviso.
        try:
            self.investigation = self._loop.run_until_complete(self._task)
        except asyncio.CancelledError:
            self._stop_without_result(InvestigationStatus.CANCELLED)
            self.log.add(EventType.INVESTIGATION_CANCELLED)
        except Exception:
            # El detalle del error va al registro; a la página solo le llega que ha fallado.
            logger.exception("La investigación ha fallado")
            self._stop_without_result(InvestigationStatus.FAILED)
            self.log.add(EventType.INVESTIGATION_FAILED)
        else:
            self.log.add(EventType.INVESTIGATION_FINISHED)
        finally:
            self._loop.close()

    def _stop_without_result(self, status: InvestigationStatus) -> None:
        self.investigation = self._job.without_result(status, datetime.now(UTC))

    async def _investigate(self) -> Investigation:
        # La página necesita saber cuántas consultas hay para calcular el progreso.
        self.log.add(EventType.INVESTIGATION_STARTED, tools=self._job.totals)
        # Los agentes trabajan a la vez. Si uno falla, se paran los demás.
        async with asyncio.TaskGroup() as group:
            for agent, task in self._job.tasks.items():
                group.create_task(self._run_agent(agent, task))

        for phase in FINAL_PHASES:
            self.log.add(EventType.INVESTIGATION_PHASE, phase=phase)
            await asyncio.sleep(self._job.phase_seconds)
        return self._job.finish(datetime.now(UTC))

    async def _run_agent(self, agent: str, task: str) -> None:
        self.log.add(EventType.AGENT_STARTED, agent, task=task)
        await self._job.run_agent(agent, self.log.add)
        self.log.add(EventType.AGENT_FINISHED, agent)


# --- Todas las investigaciones ---

class Runner:
    """Empieza, cancela y consulta investigaciones. Solo hay una en marcha a la vez."""

    def __init__(self, listener: Callable[[Event], None]) -> None:
        self._listener = listener
        self._runs: dict[str, _Run] = {}
        self._numbers = count(1)

    def start(self, description: str, incident: str, page: str = "") -> str:
        incident_type = IncidentType(incident)
        now = datetime.now(UTC)
        id = f"INV-{next(self._numbers):04d}"
        # La página y el escenario se comprueban antes de parar la anterior.
        if incident_type in PLANS:
            job = RealJob(id, description, incident_type, now, clean_page(page))
        else:
            job = SimulatedJob(id, description, load_scenario(SIMULATED[incident_type]), now)
        self.cancel_all()
        self._runs[id] = _Run(job, self._listener)
        return id

    def cancel(self, id: str) -> None:
        self._find(id).cancel()

    def cancel_all(self) -> None:
        for run in self._runs.values():
            run.cancel()

    def wait_all(self, seconds: float) -> None:
        """Espera a que se cierren las consultas ya canceladas."""
        for run in self._runs.values():
            run.wait(seconds)

    def events(self, id: str, since: int) -> list[Event]:
        return self._find(id).log.since(since)

    def investigation(self, id: str) -> Investigation:
        return self._find(id).investigation

    def _find(self, id: str) -> _Run:
        if id not in self._runs:
            raise ValueError(f"no existe la investigación {id!r}")
        return self._runs[id]
