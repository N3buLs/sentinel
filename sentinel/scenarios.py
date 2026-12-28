"""Escenarios: averías simuladas que se guardan en scenarios/*.json.

De momento dicen qué agentes trabajan, qué consultan y cuánto tardan.
"""

from pathlib import Path
from typing import Literal

from pydantic import Field

from .domain.base import Strict

FOLDER = Path(__file__).resolve().parent.parent / "scenarios"


class Step(Strict):
    """Una consulta simulada de un agente."""

    tool: str                                 # nombre en el catálogo: "net.resolve_dns"...
    duration_ms: int = Field(ge=0)
    evidence: int = Field(default=1, ge=0)    # cuántas evidencias da


class Scenario(Strict):
    agents: dict[Literal["system", "event", "network"], list[Step]] = Field(min_length=1)


def load_scenario(name: str) -> Scenario:
    # El nombre llega desde la página: solo vale si es uno de los archivos que hay.
    # Así no se puede usar para leer otra carpeta del equipo.
    files = {file.stem: file for file in FOLDER.glob("*.json")}
    if name not in files:
        raise ValueError(f"no existe el escenario {name!r}")
    return Scenario.model_validate_json(files[name].read_text(encoding="utf-8"))
