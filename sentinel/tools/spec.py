"""La ficha de una herramienta: qué ejecuta, quién puede usarla y qué hechos da."""

from collections.abc import Callable
from dataclasses import dataclass
from typing import Any

from ..domain.base import Strict


class NoParams(Strict):
    """Para las herramientas que no necesitan ningún dato."""


@dataclass(frozen=True)
class ToolSpec:
    name: str                       # "net.adapters"
    label: str                      # cómo se llama en la pantalla: "Adaptadores de red"
    script: str                     # archivo de scripts/
    allowed_agents: frozenset[str]
    timeout_s: float
    row: type[Strict]               # cómo tiene que ser cada resultado del script
    # Convierte los resultados en hechos. El id, la consulta y la fecha los pone el registro.
    read: Callable[[list[Any]], list[dict[str, Any]]]
    params: type[Strict] = NoParams
    # El hecho que da no encontrar nada, si su texto depende de lo que se ha preguntado.
    nothing: Callable[[Any], dict[str, Any]] | None = None
    # El dato que dice con quién se contacta fuera de casa, si contacta con alguien.
    target: str | None = None
