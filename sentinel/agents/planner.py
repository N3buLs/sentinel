"""El que decide el siguiente paso de un agente. Este lo hace con reglas, sin IA.

Las reglas están en el plan de cada avería (sentinel/incidents/*_plan.py).
Con los mismos hechos decide siempre lo mismo.
"""

from collections.abc import Callable
from dataclasses import dataclass, field

from ..domain import Fact
from ..incidents.base import AgentTask, Request, Step, View


@dataclass(frozen=True)
class Decision:
    """Lo que toca ahora: qué se consulta y qué se omite, con su motivo."""

    do: list[Request] = field(default_factory=list)
    skip: list[tuple[Request, str]] = field(default_factory=list)


class RulePlanner:
    def __init__(self, task: AgentTask, view: Callable[[list[Fact]], View]) -> None:
        self._turns = list(task.turns)
        self._waiting: list[Step] = []
        self._view = view

    def decide(self, facts: list[Fact]) -> Decision | None:
        """El siguiente turno, según lo encontrado hasta ahora. None si ya no queda nada."""
        if not self._turns and not self._waiting:
            return None
        view = self._view(facts)
        decision = Decision()
        waited, self._waiting = self._waiting, []
        for step in waited:
            self._place(step, view, decision, can_wait=False)  # solo se espera un turno
        for step in self._turns.pop(0) if self._turns else ():
            self._place(step, view, decision, can_wait=True)
        return decision

    def _place(self, step: Step, view: View, decision: Decision, can_wait: bool) -> None:
        reason = step.skip_if(view)
        if reason:
            decision.skip.append((step.request, reason))
        elif can_wait and step.wait_if(view):
            self._waiting.append(step)
        else:
            decision.do.append(step.request)
