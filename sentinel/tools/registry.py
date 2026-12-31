"""Registro: la única puerta para usar una herramienta.

Comprueba que existe, que ese agente puede usarla y que los datos son correctos.
Después la ejecuta, oculta lo personal y devuelve hechos ya validados.
"""

import logging
import time
from collections.abc import Iterator, Mapping
from dataclasses import dataclass, field
from datetime import UTC, datetime
from itertools import count
from typing import Any

from pydantic import ValidationError

from ..domain import Fact, Limitation, Source, ToolRun, ToolStatus
from .catalog import CATALOG
from .catalog.connection import FIXED_DESTINATIONS
from .powershell import PowerShellBlocked, ScriptDenied, ScriptError, run_script
from .redaction import redact
from .spec import ToolSpec

logger = logging.getLogger(__name__)

# Lo que se le cuenta a la persona cuando una consulta no sale bien.
REASONS = {
    ToolStatus.DENIED: "Windows no ha dado permiso para leerlo",
    ToolStatus.TIMEOUT: "La consulta ha tardado demasiado",
    ToolStatus.FAILED: "La consulta ha fallado",
}
BLOCKED = "Este equipo no permite usar PowerShell para consultarlo"


class ToolRejected(Exception):
    """La petición no cumple las normas: no se ha ejecutado nada."""


@dataclass(frozen=True)
class ToolResult:
    run: ToolRun
    facts: list[Fact] = field(default_factory=list)
    limitation: Limitation | None = None  # si no se pudo mirar: nunca cuenta como "está bien"


def make_facts(
    spec: ToolSpec, rows: list[Any], run: ToolRun, observed_at: datetime, numbers: Iterator[int]
) -> list[Fact]:
    """Convierte los resultados de una consulta en hechos. Lo usan también los escenarios."""
    if spec.nothing and not rows:
        contents = [spec.nothing(spec.params.model_validate(run.params))]
    else:
        contents = spec.read(rows)
    return [
        Fact(
            id=f"F{next(numbers)}",
            run_id=run.id,
            observed_at=observed_at,
            read_from=spec.label,
            **content,
        )
        for content in contents
    ]


def make_limitation(spec: ToolSpec, run: ToolRun, reason: str | None = None) -> Limitation:
    """Lo que se dice de una consulta que no ha salido bien."""
    return Limitation(subject=spec.label, reason=reason or REASONS[run.status], run_id=run.id)


class Registry:
    """Uno por investigación, para que los números de sus consultas y hechos no se repitan."""

    def __init__(
        self, catalog: Mapping[str, ToolSpec] = CATALOG, page: str | None = None
    ) -> None:
        self._catalog = catalog
        # Fuera de casa solo se contacta con la lista fija y con la página de la persona.
        self._destinations = {*FIXED_DESTINATIONS, page}
        self._run_numbers = count(1)
        self._fact_numbers = count(1)

    async def execute(
        self, tool: str, agent: str, params: dict[str, Any] | None = None
    ) -> ToolResult:
        spec, clean_params = self._check(tool, agent, params or {})

        # 1. Consultar
        started_at, clock = datetime.now(UTC), time.perf_counter()
        rows: list[Any] = []
        reason = None
        try:
            output = await run_script(spec.script, clean_params, spec.timeout_s)
            rows = [spec.row.model_validate(row) for row in redact(output)]
            status = ToolStatus.OK if rows else ToolStatus.EMPTY
        except TimeoutError:
            status = ToolStatus.TIMEOUT
        except PowerShellBlocked:
            status, reason = ToolStatus.DENIED, BLOCKED
        except ScriptDenied:
            status = ToolStatus.DENIED
        except ScriptError as error:
            logger.warning("%s: %s", tool, error)
            status = ToolStatus.FAILED
        except ValidationError as error:
            # Se apunta qué campo falla, pero no su contenido.
            fields = [item["loc"] for item in error.errors()]
            logger.warning("%s: datos con otra forma en %s", tool, fields)
            status = ToolStatus.FAILED

        run = ToolRun(
            id=f"R{next(self._run_numbers)}",
            tool=tool,
            agent=agent,
            params=clean_params,
            status=status,
            source=Source.REAL,
            started_at=started_at,
            duration_ms=round((time.perf_counter() - clock) * 1000),
        )

        # 2. Si no se pudo mirar, se dice
        if status in REASONS:
            return ToolResult(run, limitation=make_limitation(spec, run, reason))

        # 3. Convertir en hechos. Con una lista vacía también puede haber alguno
        return ToolResult(run, make_facts(spec, rows, run, datetime.now(UTC), self._fact_numbers))

    def _check(
        self, tool: str, agent: str, params: dict[str, Any]
    ) -> tuple[ToolSpec, dict[str, Any]]:
        """Las cuatro preguntas antes de ejecutar nada."""
        spec = self._catalog.get(tool)
        if spec is None:
            raise ToolRejected(f"la herramienta {tool!r} no está en el catálogo")
        if agent not in spec.allowed_agents:
            raise ToolRejected(f"el agente {agent!r} no puede usar {tool}")
        try:
            clean = spec.params.model_validate(params).model_dump(mode="json")
        except ValidationError as error:
            raise ToolRejected(f"parámetros incorrectos para {tool}") from error
        if spec.target and clean[spec.target] not in self._destinations:
            raise ToolRejected(f"{tool} no puede contactar con {clean[spec.target]!r}")
        return spec, clean
