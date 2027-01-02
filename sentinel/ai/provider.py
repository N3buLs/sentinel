"""Cómo se le pregunta a una IA, sea cual sea.

Siempre se le pide una respuesta con una forma exacta, y se comprueba antes de usarla.
"""

from abc import ABC, abstractmethod
from typing import Any

from pydantic import ValidationError

from ..domain.base import Strict

ATTEMPTS = 2  # la pregunta y un reintento


class AiError(Exception):
    """La IA no está o no ha contestado algo que valga. Se sigue solo con las reglas."""


class LLMProvider(ABC):
    async def ask[Answer: Strict](
        self, instructions: str, question: str, shape: type[Answer]
    ) -> Answer:
        """Pregunta y devuelve la respuesta ya comprobada, o AiError si no hay manera."""
        messages = [
            {"role": "system", "content": instructions},
            {"role": "user", "content": question},
        ]
        for _ in range(ATTEMPTS):
            text = await self._reply(messages, shape.model_json_schema())
            try:
                return shape.model_validate_json(text)
            except ValidationError:
                # Se le enseña lo que ha contestado, para que lo corrija.
                messages += [
                    {"role": "assistant", "content": text},
                    {"role": "user", "content": "Eso no cumple el formato. Contesta solo el JSON."},
                ]
        raise AiError("la respuesta no cumple el formato")

    @abstractmethod
    async def _reply(self, messages: list[dict[str, str]], schema: dict[str, Any]) -> str:
        """Lo que contesta el modelo, tal cual."""
