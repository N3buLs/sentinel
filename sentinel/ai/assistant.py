"""Las tres cosas que hace la IA: entender lo que escribe la persona, proponer y explicar.

No decide nada. Elige entre opciones cerradas, y lo que escribe se enseña aparte del
diagnóstico, que siempre es del motor de reglas.
"""

import re
from typing import Annotated, Literal

from pydantic import Field, create_model

from ..domain import Diagnosis, Fact, IncidentType
from ..domain.base import Strict
from .provider import AiError, LLMProvider

ROLE = "Eres un técnico de soporte de Windows. Contesta en español de España."


# --- 1. Entender: de qué tipo es el problema ---

TYPES = """Di de qué tipo es el problema:
connectivity: red, wifi, internet o páginas web.
performance: el equipo va lento, a tirones o hace mucho ruido.
applications: un programa concreto (Excel, un juego...) falla, no abre o se cierra.
restarts: el equipo entero se reinicia, se apaga, se bloquea o sale una pantalla azul.
other: solo si no es ninguno de los anteriores. Por ejemplo, la impresora o el sonido."""


class Kind(Strict):
    answer: IncidentType


async def classify(ai: LLMProvider, description: str) -> IncidentType:
    return (await ai.ask(f"{ROLE} {TYPES}", description, Kind)).answer


# --- 2. Proponer: qué más mirar ---

PROPOSE = """Un motor de reglas ha revisado un equipo y no ha podido confirmar la causa.
Los hechos que llevan [!] se salen de lo normal.
Elige las comprobaciones de la lista que ayudarían a salir de dudas. Ninguna, si no hace falta."""


async def propose(ai: LLMProvider, facts: list[Fact], checks: dict[str, str]) -> list[str]:
    """checks: el código de cada comprobación y para qué sirve. No puede salirse de ellas.

    No se le pregunta la causa: al medirlo, ningún modelo pequeño acertaba más de la mitad.
    """
    shape = create_model(
        "Checks",
        __base__=Strict,
        checks=(Annotated[list[Literal[tuple(checks)]], Field(max_length=2)], ...),
    )
    question = "\n\n".join((
        "Hechos:\n" + "\n".join(
            f"{'[!] ' if fact.relevant else ''}{fact.label}. {fact.text}" for fact in facts
        ),
        "Comprobaciones:\n" + "\n".join(f"{id}: {text}" for id, text in checks.items()),
    ))
    answer = await ai.ask(f"{ROLE} {PROPOSE}", question, shape)
    return list(dict.fromkeys(answer.checks))


# --- 3. Explicar el resultado con palabras sencillas ---

EXPLAIN = (
    "Explica este diagnóstico a una persona que no sabe de informática, tratándola de tú. "
    "Escribe solo dos frases cortas: la primera cuenta el problema y la segunda empieza "
    "por «Puedes». "
    "Usa solo lo que dice el texto: ni causas ni consejos nuevos. Sin saludos."
)


class Explanation(Strict):
    text: str = Field(min_length=20, max_length=700)


def diagnosis_text(diagnosis: Diagnosis) -> str:
    return "\n".join((
        f"Resultado: {diagnosis.title}", diagnosis.summary, diagnosis.detail or "",
        "Qué puede hacer la persona: " + " ".join(diagnosis.next_steps),
    ))


def invented_numbers(text: str, source: str) -> set[str]:
    """Los números que no están en el diagnóstico: nadie se los ha dado."""
    return set(re.findall(r"\d+", text)) - set(re.findall(r"\d+", source))


async def explain(ai: LLMProvider, diagnosis: Diagnosis) -> str:
    source = diagnosis_text(diagnosis)
    text = (await ai.ask(f"{ROLE} {EXPLAIN}", source, Explanation)).text
    # Algunos modelos escriben los saltos de línea como \n: se deja en un solo párrafo.
    text = " ".join(text.replace("\\n", " ").split())
    if invented_numbers(text, source):
        raise AiError("la explicación trae números inventados")
    if not text.endswith((".", "!")):
        raise AiError("la explicación se ha cortado a medias")
    return text
