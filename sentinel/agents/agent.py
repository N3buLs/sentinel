"""El bucle de un agente: decidir, consultar, mirar lo encontrado y volver a decidir.

Los tres agentes (Sistema, Eventos y Red) usan este mismo bucle. Lo que cambia de uno a
otro es su plan y las herramientas que le deja usar el registro.
"""

import asyncio
import time
from collections.abc import Callable
from dataclasses import dataclass, field

from ..domain import Fact, Limitation, ToolRun
from ..events import EventType
from ..incidents.base import AgentTask, Request
from ..tools.catalog import CATALOG
from ..tools.registry import Registry
from .planner import RulePlanner

# Avisa de algo: tipo de evento, agente y datos.
Report = Callable[..., object]


# --- Límites ---

class Budget:
    """Lo que puede gastar una investigación entre todos sus agentes.

    Al llegar al límite no se empieza nada más, y se termina con lo que haya.
    """

    REASON = "Se ha llegado al límite de la investigación"

    def __init__(self, tools: int = 25, seconds: float = 90) -> None:
        self._tools_left = tools
        self._deadline = time.monotonic() + seconds

    def take(self) -> bool:
        """Pide permiso para una consulta más."""
        if self._tools_left <= 0 or time.monotonic() >= self._deadline:
            return False
        self._tools_left -= 1
        return True


# --- El agente ---

@dataclass(frozen=True)
class AgentResult:
    """Lo que entrega un agente. No saca conclusiones: eso es del motor de evidencias."""

    runs: list[ToolRun] = field(default_factory=list)
    facts: list[Fact] = field(default_factory=list)
    limitations: list[Limitation] = field(default_factory=list)


class Agent:
    def __init__(
        self,
        task: AgentTask,
        planner: RulePlanner,
        registry: Registry,
        budget: Budget,
        report: Report,
    ) -> None:
        self._task = task
        self._name = task.agent
        self._planner = planner
        self._registry = registry
        self._budget = budget
        self._report = report

    async def run(self) -> AgentResult:
        self._start()
        result = AgentResult()
        while decision := self._planner.decide(result.facts):
            for request, reason in decision.skip:
                self._skip(request, f"no hace falta, {reason}")
            # Las de un mismo turno van a la vez. Si se cancela, se cierran todas.
            async with asyncio.TaskGroup() as tasks:
                for request in decision.do:
                    if self._budget.take():
                        tasks.create_task(self._execute(request, result))
                    else:
                        # No es que sobre: ha quedado sin mirar, y eso se dice en el resultado.
                        label = self._skip(request, "sin mirar, se ha llegado al límite")
                        result.limitations.append(Limitation(subject=label, reason=Budget.REASON))
        self._report(EventType.AGENT_FINISHED, self._name)
        return result

    def _start(self) -> None:
        # En otra ronda se dice por qué se le vuelve a llamar y cuánto trabajo se añade.
        again = {}
        if self._task.reason:
            again = {"reason": self._task.reason, "tools": len(self._task.requests)}
        self._report(EventType.AGENT_STARTED, self._name, task=self._task.goal, **again)

    async def _execute(self, request: Request, result: AgentResult) -> None:
        self._report(EventType.TOOL_STARTED, self._name, tool=request.tool)
        answer = await self._registry.execute(request.tool, self._name, request.params)
        result.runs.append(answer.run)
        result.facts.extend(answer.facts)
        if answer.limitation:
            result.limitations.append(answer.limitation)
        report_result(self._report, answer.run, answer.facts)

    def _skip(self, request: Request, reason: str) -> str:
        """Avisa de lo que no se consulta y devuelve su nombre para la pantalla."""
        label = CATALOG[request.tool].label
        self._report(
            EventType.TOOL_SKIPPED, self._name, tool=request.tool, label=label, reason=reason
        )
        return label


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
