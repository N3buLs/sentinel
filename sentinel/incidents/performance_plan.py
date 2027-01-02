"""Rendimiento: qué consulta cada agente. Aquí no se omite nada: todo mide algo distinto."""

from .base import AgentTask, Option, Plan, Request, Step


def first_round(page: str | None) -> list[AgentTask]:
    return [
        AgentTask("system", "Midiendo procesador, memoria, disco y programas...", ((
            # Las dos primeras miden a la vez, para poder comparar lo que dicen
            Step(Request("system.load")),
            Step(Request("system.processes")),
            Step(Request("system.disk")),
            Step(Request("system.uptime")),
        ),)),
        AgentTask("event", "Leyendo errores de disco y bloqueos...", ((
            Step(Request("event.disk_errors")),
            Step(Request("event.app_hangs")),
        ),)),
    ]


def more_rounds(pc) -> list[AgentTask]:
    # El disco está mal, pero esta semana no hay errores: se mira el último mes.
    if pc.bad_disks and pc.of("event.no_disk_errors"):
        return [AgentTask(
            "event", "Buscando errores de disco del último mes...",
            ((Step(Request("event.disk_errors", {"days": 30})),),),
            reason="Windows ve mal un disco",
        )]
    return []


# --- Lo que puede proponer la IA local cuando las reglas no confirman la causa ---

OPTIONS = {
    "bloqueos_semana": Option(
        "event", Request("event.app_hangs", {"hours": 7 * 24}),
        "buscar programas bloqueados en los últimos 7 días",
    ),
    "disco_mes": Option(
        "event", Request("event.disk_errors", {"days": 30}),
        "buscar errores de disco del último mes",
    ),
}

PERFORMANCE_PLAN = Plan(first=first_round, more=more_rounds, options=OPTIONS)
