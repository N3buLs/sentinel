"""Tests de los agentes: qué deciden comprobar, qué omiten y cuándo paran.

Lo más importante: omitir consultas nunca puede cambiar el diagnóstico. Por eso cada
avería se investiga dos veces, decidiendo y sin omitir nada, y se comparan.
"""

import asyncio
import random
from dataclasses import dataclass, replace
from datetime import UTC, datetime
from itertools import count
from typing import Any

import pytest
from test_engine import FIRES, HEALTHY, OFFLINE, OPTIONS

from sentinel.agents import Budget, Orchestrator
from sentinel.domain import IncidentType, Source, ToolRun, ToolStatus
from sentinel.events import EventType
from sentinel.evidence import conclude
from sentinel.incidents import INCIDENTS, PLANS
from sentinel.incidents.base import Step
from sentinel.scenarios import FOLDER, load_scenario
from sentinel.tools.catalog import CATALOG
from sentinel.tools.registry import ToolResult, make_facts, make_limitation

NOW = datetime(2026, 12, 29, 10, 0, tzinfo=UTC)
PAGE = "www.ejemplo.com"
CONNECTIVITY = IncidentType.CONNECTIVITY
# Las consultas que puede usar Conectividad
NETWORK_TOOLS = {r.tool for task in PLANS[CONNECTIVITY].first(PAGE) for r in task.requests}


# --- Un registro inventado: contesta sin tocar el equipo ---

class FakeRegistry:
    """answers: lo que contesta cada herramienta. None es que no se ha podido leer.

    "week" es lo que hay al buscar errores de servicios más atrás.
    """

    def __init__(self, answers):
        self.answers = answers
        self.asked = []
        self._numbers = count(1)

    async def execute(self, tool, agent, params):
        self.asked.append((tool, params))
        rows = self._rows(tool, params)
        run = ToolRun(
            id=f"R{len(self.asked)}", tool=tool, agent=agent, params=params, source=Source.REAL,
            status=ToolStatus.FAILED if rows is None else ToolStatus.OK,
            started_at=NOW, duration_ms=1,
        )
        spec = CATALOG[tool]
        if rows is None:
            return ToolResult(run, limitation=make_limitation(spec, run))
        rows = [spec.row.model_validate(row) for row in rows]
        return ToolResult(run, make_facts(spec, rows, run, NOW, self._numbers))

    def _rows(self, tool, params):
        if tool == "event.service_errors" and params:
            return [r for r in self.answers.get("week", []) if r["service"] in params["names"]]
        rows = self.answers.get(tool)
        if rows is None or not params:
            return rows
        # Estas dos se preguntan varias veces: a cada pregunta, su respuesta.
        if tool == "net.test_tcp":
            return [row for row in rows if row["destination"] == params["destination"]] or None
        server = params.get("server")
        return [
            row for row in rows
            if row["name"] == params["name"] and row["public"] == (server is not None)
            and (server is None or server in row["servers"])
        ] or None


@pytest.fixture(scope="module", autouse=True)
def loop():
    """Un solo bucle para todos: crear uno por investigación haría lento el test."""
    global LOOP
    with asyncio.Runner() as LOOP:
        yield


@dataclass
class Investigated:
    result: Any
    asked: list   # (herramienta, datos) de cada consulta hecha
    events: list  # (tipo, datos) de cada aviso

    def __iter__(self):
        return iter((self.result, self.asked, self.events))


def investigate(answers, page=None, skip=True, budget=None):
    """Una investigación entera. Con skip=False se consulta todo, sin decidir."""
    registry, events, plan = FakeRegistry(answers), [], PLANS[CONNECTIVITY]
    tasks = plan.first(page)
    if not skip:
        tasks = [
            replace(task, turns=tuple(tuple(Step(s.request) for s in turn) for turn in task.turns))
            for task in tasks
        ]
    orchestrator = Orchestrator(
        tasks, plan, INCIDENTS[CONNECTIVITY].view, registry, budget or Budget(),
        lambda type, agent, **data: events.append((type, data)),
    )
    found = LOOP.run(orchestrator.run())
    result = conclude(CONNECTIVITY, found.runs, found.facts, found.limitations)
    return Investigated(result, registry.asked, events)


def tools(asked):
    return {tool for tool, _ in asked}


# --- Omitir no cambia el diagnóstico ---

def same_answer(answers, page=None):
    """Compara la investigación que decide con la que lo consulta todo."""
    result, asked, _ = investigate(answers, page)
    complete, everything, _ = investigate(answers, page, skip=False)
    for name in ("level", "title", "fault_area", "coverage", "next_steps", "proof"):
        assert getattr(result.diagnosis, name) == getattr(complete.diagnosis, name), answers
    return len(everything) - len(asked)


def scenario_answers(name):
    """Lo que contesta Windows en un escenario, reunido por herramienta."""
    answers = {}
    for plan in load_scenario(name).agents.values():
        for step in plan.steps:
            if step.rows is not None:
                answers.setdefault(step.tool, []).extend(step.rows)
    return answers


SOLVED = [f.stem for f in FOLDER.glob("*.json") if load_scenario(f.stem).diagnosis is None]


@pytest.mark.parametrize("page", [None, PAGE])
@pytest.mark.parametrize("name", SOLVED)
def test_scenarios_end_the_same(name, page):
    same_answer(scenario_answers(name), page)


@pytest.mark.parametrize("rule, level, start, changes", FIRES)
def test_every_cause_is_still_found(rule, level, start, changes):
    base = HEALTHY | OFFLINE if start.__name__ == "broken" else HEALTHY
    changes = {name.replace("_", ".", 1): rows for name, rows in changes.items()}
    same_answer(base | changes)


def old_error(service):
    return {"service": service, "event": 7000, "time": NOW}


def test_many_combinations_end_the_same():
    chance = random.Random(41)
    page_tcp = [None, *({"destination": PAGE, "status": s, "ms": 20} for s in ("connected", "timeout"))]
    page_dns = [None, *(
        {"name": PAGE, "public": public, "servers": ["1.1.1.1" if public else "192.168.1.1"],
         "status": status, "ms": 20}
        for public in (False, True) for status in ("resolved", "not_found", "timeout")
    )]
    saved = 0
    for _ in range(3000):
        answers = {tool: chance.choice(options) for tool, options in OPTIONS.items()}
        answers["week"] = chance.choice([[], [old_error("Dhcp")], [old_error("WlanSvc")]])
        # Los scripts sacan el router de Windows: si no hay ninguno, no devuelven nada.
        configured = answers["net.ip_config"]
        if configured is not None and not any(row["gateways"] for row in configured):
            answers |= {"net.ping_gateway": [], "net.neighbors": []}
        for tool, options in (("net.test_tcp", page_tcp), ("net.resolve_dns", page_dns)):
            extra = chance.choice(options)
            if extra and answers[tool] is not None:
                answers[tool] = [*answers[tool], extra]
        saved += same_answer(answers, chance.choice([None, PAGE])) > 0
    assert saved > 1000  # si no se omitiera casi nunca, la comparación no probaría nada


# --- Qué decide en cada caso ---

def test_healthy_network_only_skips_the_neighbors():
    _, asked, events = investigate(HEALTHY)
    assert NETWORK_TOOLS - tools(asked) == {"net.neighbors"}
    skipped = [data for type, data in events if type is EventType.TOOL_SKIPPED]
    assert [(item["label"], item["reason"]) for item in skipped] == [
        ("Equipos vecinos", "no hace falta, el router ya ha contestado"),
    ]


def test_without_network_the_dns_is_not_asked():
    result, asked, _ = investigate(scenario_answers("sin_ip"), PAGE)
    assert not {"net.ping_gateway", "net.neighbors", "net.resolve_dns"} & tools(asked)
    # La prueba de internet no se omite: sin ella la causa no se puede confirmar.
    assert [params for tool, params in asked if tool == "net.test_tcp"] == [
        {"destination": "1.1.1.1"}, {"destination": "8.8.8.8"},
    ]
    assert result.diagnosis.proof


def test_a_disabled_adapter_does_not_need_the_dns():
    # Aquí no se sabe nada del router, así que se pregunta por él antes de rendirse.
    _, asked, _ = investigate(scenario_answers("desactivado"), PAGE)
    assert NETWORK_TOOLS - tools(asked) == {"net.resolve_dns"}


def test_a_silent_router_is_searched_in_the_network():
    silent = [{"gateway": "192.168.1.1", "sent": 4, "times": []}]
    _, asked, _ = investigate(HEALTHY | {"net.ping_gateway": silent})
    assert "net.neighbors" in tools(asked)


def test_a_connection_without_router_still_asks_the_dns():
    # Algunas conexiones móviles no tienen router: si se sale a internet, hay que seguir.
    no_router = [row | {"gateways": []} for row in HEALTHY["net.ip_config"]]
    _, asked, _ = investigate(HEALTHY | {"net.ip_config": no_router})
    order = [tool for tool, _ in asked]
    assert order.index("net.test_tcp") < order.index("net.resolve_dns")


def test_what_could_not_be_read_is_not_taken_for_granted():
    unread = {"net.adapters": None, "net.ip_config": None, "net.ping_gateway": None}
    _, asked, _ = investigate(HEALTHY | unread)
    assert tools(asked) == NETWORK_TOOLS


def test_the_page_is_not_asked_if_nothing_works():
    _, asked, _ = investigate(scenario_answers("proveedor"), PAGE)
    assert not any(PAGE in params.values() for _, params in asked)


# --- Límites ---

def test_the_limit_of_tools_stops_the_agents():
    result, asked, events = investigate(HEALTHY, budget=Budget(tools=4))
    assert len(asked) == 4
    reasons = {data["reason"] for type, data in events if type is EventType.TOOL_SKIPPED}
    assert "sin mirar, se ha llegado al límite" in reasons
    # Lo que quedó sin mirar se dice, y no se da por bueno.
    assert Budget.REASON in {item.reason for item in result.limitations}
    assert result.diagnosis.coverage == "partial"


def test_the_limit_of_time_stops_the_agents():
    result, asked, _ = investigate(HEALTHY, budget=Budget(seconds=0))
    assert asked == []
    assert result.diagnosis.coverage == "none"


def test_the_whole_plan_fits_in_the_limit():
    budget = Budget()
    assert all(budget.take() for task in PLANS[CONNECTIVITY].first(PAGE) for _ in task.requests)
