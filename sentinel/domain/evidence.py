"""Las causas posibles y las evidencias que las apoyan o las contradicen."""

from enum import StrEnum
from typing import Literal, Self

from pydantic import Field, model_validator

from .base import Strict


# --- Evidencias ---

class EvidenceLink(Strict):
    """Une un hecho con una hipótesis. Un enlace débil es solo un indicio."""

    fact_id: str
    relation: Literal["supports", "contradicts"]
    strength: Literal["weak", "medium", "strong"]
    rule_id: str      # qué regla lo decidió: "C09"...
    explanation: str


# --- Hipótesis ---

class HypothesisStatus(StrEnum):
    PROPOSED = "proposed"    # posible, sin evidencias suficientes
    SUPPORTED = "supported"  # respaldada, sin confirmar
    CONFIRMED = "confirmed"  # ha superado su prueba de confirmación
    DISCARDED = "discarded"


class Hypothesis(Strict):
    """Una causa posible."""

    id: str
    title: str
    origin: Literal["rule", "ai"]
    status: HypothesisStatus
    confidence: Literal["low", "medium", "high"]
    confidence_reason: str
    links: list[EvidenceLink] = Field(default_factory=list)

    @model_validator(mode="after")
    def _confirmed_needs_evidence(self) -> Self:
        # Confirmada = confianza alta + evidencia a favor + prueba superada.
        # La prueba la decide el motor de evidencias; aquí se exige lo demás.
        if self.status is HypothesisStatus.CONFIRMED:
            if self.confidence != "high":
                raise ValueError("una hipótesis confirmada exige confianza alta")
            if not any(link.relation == "supports" for link in self.links):
                raise ValueError("una hipótesis confirmada exige una evidencia a favor")
        return self


# --- Pruebas pendientes ---

class PendingCheck(Strict):
    """Lo que falta por comprobar para confirmar o descartar una hipótesis."""

    hypothesis_id: str
    description: str
    tool: str | None = None  # None: la tiene que hacer una persona
