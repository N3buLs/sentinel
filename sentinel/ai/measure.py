"""Prueba los modelos instalados para elegir uno midiendo. Se lanza a mano:

    python -m sentinel.ai.measure                 todos los de la lista
    python -m sentinel.ai.measure otro:4b         uno nuevo, añadiéndolo antes a MODELS

Usa las mismas preguntas que la aplicación, con los escenarios simulados.
No lee nada del equipo ni cambia ningún ajuste.
"""

import asyncio
import sys
import time
from collections.abc import Awaitable
from datetime import UTC, datetime
from typing import Any

from ..domain import Investigation
from ..scenarios import load_scenario
from . import assistant
from .ollama import MODELS, Ollama
from .provider import AiError, LLMProvider

NOW = datetime(2026, 12, 31, 10, 0, tzinfo=UTC)

# Lo que escribe la persona y de qué tipo es
DESCRIPTIONS = (
    ("No me cargan las páginas web", "connectivity"),
    ("el wifi se me desconecta cada dos por tres", "connectivity"),
    ("Estoy conectado pero no tengo internet", "connectivity"),
    ("El ordenador va muy lento desde ayer", "performance"),
    ("tarda una eternidad en abrir cualquier cosa", "performance"),
    ("El ventilador suena mucho y todo va a tirones", "performance"),
    ("Excel se cierra solo al guardar", "applications"),
    ("no se me abre el Photoshop", "applications"),
    ("Pantalla azul y se reinicia solo", "restarts"),
    ("La impresora no imprime en color", "other"),
)

EXPLAINED = ("dns", "proveedor", "sin_ip")


def simulated(name: str) -> Investigation:
    return load_scenario(name).investigate("INV-0001", "Prueba", NOW)


class Score:
    """Los resultados de un modelo."""

    def __init__(self) -> None:
        self.right = self.invalid = 0
        self.seconds: list[float] = []
        self.wrong: list[str] = []

    async def add(self, name: str, asking: Awaitable[Any], expected: Any) -> None:
        started = time.perf_counter()
        try:
            answer = await asking
        except AiError as error:
            self.invalid += 1
            self.wrong.append(f"{name} -> {error}")
        else:
            if answer == expected:
                self.right += 1
            else:
                self.wrong.append(f"{name} -> {answer}")
        self.seconds.append(time.perf_counter() - started)

    def __str__(self) -> str:
        total = len(self.seconds)
        return (
            f"{self.right}/{total} aciertos, {self.invalid} sin respuesta válida, "
            f"{sum(self.seconds) / total:.1f} s cada una"
        )


async def measure(ai: LLMProvider) -> Score:
    """Cuántas veces entiende de qué tipo es el problema."""
    score = Score()
    for text, expected in DESCRIPTIONS:
        await score.add(text, assistant.classify(ai, text), expected)
    return score


async def main(models: list[str]) -> None:
    for name in models:
        print(f"\n=== {name} ===", flush=True)
        ai = Ollama(name)
        started = time.perf_counter()
        try:
            # La primera pregunta solo carga el modelo, para no contar esa espera en las demás.
            await assistant.classify(ai, "Hola")
        except AiError as error:
            print(f"No se puede probar: {error}")
            continue
        print(f"Cargar el modelo: {time.perf_counter() - started:.1f} s")
        score = await measure(ai)
        print(f"Tipo de problema: {score}")
        for line in score.wrong:
            print(f"    {line}")
        # El texto lo tiene que leer una persona: aquí solo se enseña.
        for scenario in EXPLAINED:
            started = time.perf_counter()
            try:
                text = await assistant.explain(ai, simulated(scenario).diagnosis)
            except AiError as error:
                text = f"(no vale: {error})"
            print(f"Explicar {scenario} ({time.perf_counter() - started:.1f} s): {text}")


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    asyncio.run(main(sys.argv[1:] or list(MODELS)))
