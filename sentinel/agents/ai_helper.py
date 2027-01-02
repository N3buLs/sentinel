"""La IA local dentro de una investigación. Ayuda, pero las reglas mandan.

Si no contesta bien, se apunta y la investigación sigue igual, solo con las reglas.
"""

import logging
from collections.abc import Awaitable

from ..ai import AiError, LLMProvider, assistant
from ..domain import (
    AiNotes,
    Diagnosis,
    Fact,
    IncidentType,
    Limitation,
    ResponseLevel,
)
from ..incidents.base import Option

logger = logging.getLogger(__name__)


class AiHelper:
    """Una por investigación. Al primer fallo deja de preguntar, para no hacer esperar."""

    def __init__(self, ai: LLMProvider | None, model: str = "") -> None:
        self._ai = ai  # None: la persona la ha activado, pero no está disponible
        self._model = model
        self._working = ai is not None
        self._suggested_type: IncidentType | None = None
        self._explanation: str | None = None
        self._answers = 0

    async def _try[T](self, asking: Awaitable[T]) -> T | None:
        try:
            answer = await asking
        except AiError as error:
            logger.warning("IA local: %s", error)
            self._working = False
            return None
        self._answers += 1
        return answer

    # --- Entender ---

    async def check_type(self, description: str, chosen: IncidentType) -> None:
        """Si lo escrito parece otro tipo de problema, se sugiere. No se cambia nada."""
        if not self._working:
            return
        kind = await self._try(assistant.classify(self._ai, description))
        if kind not in (None, chosen, IncidentType.OTHER):
            self._suggested_type = kind

    # --- Proponer ---

    async def propose(
        self, facts: list[Fact], diagnosis: Diagnosis, options: dict[str, Option]
    ) -> list[Option]:
        """Pide qué más mirar. Solo si las reglas no han dejado clara la causa."""
        clear = diagnosis.level is ResponseLevel.CONFIRMED_CAUSE or (
            diagnosis.level is ResponseLevel.RULED_OUT and diagnosis.coverage == "full"
        )
        if clear or not facts or not options or not self._working:
            return []
        texts = {id: option.text for id, option in options.items()}
        chosen = await self._try(assistant.propose(self._ai, facts, texts))
        return [options[id] for id in chosen or ()]

    # --- Explicar ---

    async def explain(self, diagnosis: Diagnosis) -> None:
        """Solo si hay una avería. Cuando todo iba bien, el modelo llegó a decir lo contrario."""
        if self._working and diagnosis.level is not ResponseLevel.RULED_OUT:
            self._explanation = await self._try(assistant.explain(self._ai, diagnosis))

    # --- Lo que queda en la investigación ---

    def notes(self) -> AiNotes | None:
        if not self._answers:
            return None
        return AiNotes(
            model=self._model,
            explanation=self._explanation,
            suggested_type=self._suggested_type,
        )

    def limitations(self) -> list[Limitation]:
        if self._working:
            return []
        what = "No ha contestado bien" if self._ai else "Ollama no está abierto o no tiene modelo"
        return [Limitation(
            subject="La IA local", reason=f"{what}. El diagnóstico sale igualmente de las reglas."
        )]
