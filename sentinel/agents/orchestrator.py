"""El Orchestrator: reparte el trabajo entre los agentes y decide si hace falta otra ronda.

No consulta nada del equipo. Los agentes no hablan entre ellos: lo que encuentra uno le
llega a otro porque el Orchestrator lo junta todo y hace un encargo nuevo.
"""

import asyncio
from collections.abc import Callable
from dataclasses import replace

from ..domain import Fact, Limitation
from ..incidents.base import AgentTask, Option, Plan, Request, Step, View
from ..tools.catalog import CATALOG
from ..tools.registry import Registry
from .agent import Agent, AgentResult, Budget, Report
from .planner import RulePlanner


class Orchestrator:
    ROUNDS = 3  # como mucho, contando la primera

    def __init__(
        self,
        tasks: list[AgentTask],
        plan: Plan,
        view: Callable[[list[Fact]], View],
        registry: Registry,
        budget: Budget,
        report: Report,
    ) -> None:
        self._tasks = tasks
        self._plan = plan
        self._view = view
        self._registry = registry
        self._budget = budget
        self._report = report
        self._ordered: list[Request] = []  # lo ya encargado, para no repetirlo

    async def run(self) -> AgentResult:
        found = AgentResult()
        tasks = self._only_new(self._tasks)
        for _ in range(self.ROUNDS):
            await self._round(tasks, found)
            tasks = self._only_new(self._plan.more(self._view(found.facts)))
            if not tasks:
                return found
        # Quedaba algo por mirar, pero no caben más rondas: se dice en el resultado.
        for task in tasks:
            for request in task.requests:
                label = CATALOG[request.tool].label
                found.limitations.append(Limitation(subject=label, reason=Budget.REASON))
        return found

    def options(self) -> dict[str, Option]:
        """Lo que todavía se puede proponer: lo que no se ha encargado ya."""
        return {
            id: option for id, option in self._plan.options.items()
            if option.request not in self._ordered
        }

    async def extra(self, options: list[Option], found: AgentResult) -> None:
        """Una ronda más con lo que ha propuesto la IA. Pasa por los mismos límites."""
        tasks = [
            AgentTask(
                agent, "Comprobando lo que propone la IA local...",
                (tuple(Step(option.request) for option in options if option.agent == agent),),
                reason="lo propone la IA local",
            )
            for agent in dict.fromkeys(option.agent for option in options)
        ]
        await self._round(self._only_new(tasks), found)

    async def _round(self, tasks: list[AgentTask], found: AgentResult) -> None:
        """Los agentes de una ronda trabajan a la vez. Si uno falla, se paran los demás."""
        async with asyncio.TaskGroup() as group:
            working = [
                group.create_task(
                    Agent(
                        task, RulePlanner(task, self._view), self._registry, self._budget, self._report
                    ).run()
                )
                for task in tasks
            ]
        for result in (agent.result() for agent in working):
            found.runs.extend(result.runs)
            found.facts.extend(result.facts)
            found.limitations.extend(result.limitations)

    def _only_new(self, tasks: list[AgentTask]) -> list[AgentTask]:
        """Quita de los encargos lo que ya se ha pedido antes, y los que se quedan vacíos."""
        new = []
        for task in tasks:
            turns = tuple(
                tuple(step for step in turn if step.request not in self._ordered)
                for turn in task.turns
            )
            task = replace(task, turns=turns)
            if task.requests:
                new.append(task)
                self._ordered.extend(task.requests)
        return new
