"""Lo que se ha leído del equipo: consultas, hechos y limitaciones."""

from enum import StrEnum
from typing import Any

# AwareDatetime: fecha con zona horaria. Sin ella no se podrían ordenar bien los eventos.
from pydantic import AwareDatetime, Field

from .base import Strict


# --- Valores permitidos ---

class ToolStatus(StrEnum):
    """Cómo terminó una consulta. "No hay errores" y "no pude mirar" son distintos."""

    OK = "ok"
    EMPTY = "empty"      # se consultó y no había nada
    DENIED = "denied"    # sin permiso
    TIMEOUT = "timeout"  # tardó demasiado
    FAILED = "failed"


class Source(StrEnum):
    """De dónde salen los datos. Los simulados se identifican siempre."""

    REAL = "real"
    SIMULATED = "simulated"


# --- Modelos ---

class ToolRun(Strict):
    """Una consulta hecha por un agente con una herramienta del catálogo."""

    id: str
    tool: str
    agent: str
    params: dict[str, Any] = Field(default_factory=dict)
    status: ToolStatus
    source: Source
    started_at: AwareDatetime
    duration_ms: int = Field(ge=0)


class Fact(Strict):
    """Hecho comprobado: siempre apunta a la consulta que lo leyó."""

    id: str
    run_id: str
    kind: str     # tipo de dato: "dns.resolution", "service.state"...
    subject: str  # de qué habla: un adaptador, un servicio...
    data: dict[str, Any]
    observed_at: AwareDatetime                 # cuándo se leyó
    occurred_at: AwareDatetime | None = None   # cuándo pasó (solo en eventos)


class Limitation(Strict):
    """Algo que no se pudo comprobar, y por qué."""

    run_id: str
    reason: str
