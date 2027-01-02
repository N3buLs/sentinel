"""Crea los datos de la demostración del navegador, donde no hay Python.

Copia los escenarios a frontend/js/datos/ejemplos.js. Hay que repetirlo al cambiar uno:
    python -m sentinel.web_demo
"""

import json
from datetime import UTC, datetime, timedelta
from pathlib import Path

from .runner import FINAL_PHASES
from .scenarios import FOLDER, load_scenario

TARGET = Path(__file__).resolve().parent.parent / "frontend" / "js" / "datos" / "ejemplos.js"

PHASE_SECONDS = 1.3  # lo que dura cada fase final: MS_FASE, en navegador.js

# Fecha fija: así el archivo solo cambia cuando cambia un escenario.
STARTED_AT = datetime(2026, 12, 28, 10, 24, tzinfo=UTC)

HEADER = """\
/* ============================================================
   DATOS SIMULADOS para el navegador. NO EDITAR A MANO
   ------------------------------------------------------------
   Este archivo lo crea Python con los escenarios de scenarios/:
     python -m sentinel.web_demo

   Cada ejemplo tiene:
     tareas       -> lo que dice cada agente mientras trabaja
     investigacion -> lo mismo que devuelve get_investigation
   ============================================================ */
"""


def build() -> str:
    """El contenido de ejemplos.js."""
    examples = {}
    for name in sorted(file.stem for file in FOLDER.glob("*.json")):
        scenario = load_scenario(name)
        # El nombre del escenario hace de identificador: #/resultado/dns
        investigation = scenario.investigate(name, "Ejemplo", STARTED_AT)
        final_phases = timedelta(seconds=len(FINAL_PHASES) * PHASE_SECONDS)
        investigation = investigation.model_copy(
            update={"finished_at": investigation.finished_at + final_phases}
        )
        examples[name] = {
            "tareas": {agent: plan.task for agent, plan in scenario.agents.items()},
            "investigacion": investigation.model_dump(mode="json"),
        }
    return f"{HEADER}const EJEMPLOS = {json.dumps(examples, ensure_ascii=False, indent=2)};\n"


if __name__ == "__main__":
    TARGET.write_text(build(), encoding="utf-8", newline="\n")
    print(f"Creado {TARGET}")
