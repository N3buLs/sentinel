"""Cuánto se puede confiar en una causa. Con palabras: un porcentaje parecería medido y no lo es."""

from dataclasses import dataclass
from typing import Literal

from ..domain import EvidenceLink, HypothesisStatus


@dataclass(frozen=True)
class Verdict:
    status: HypothesisStatus
    confidence: Literal["low", "medium", "high"]
    reason: str


def judge(links: list[EvidenceLink], tools: dict[str, str], proven: bool) -> Verdict:
    """Valora una causa por sus evidencias.

    tools dice de qué herramienta sale cada hecho. proven, si ha pasado su prueba.
    """
    supports = [link for link in links if link.relation == "supports"]
    strengths = [link.strength for link in supports]

    # Una evidencia fuerte en contra la descarta, tenga lo que tenga a favor.
    against = next(
        (link for link in links if link.relation == "contradicts" and link.strength == "strong"),
        None,
    )
    if against:
        return Verdict(HypothesisStatus.DISCARDED, "low", f"Descartada: {against.explanation}")

    # Con solo indicios no hay causa: se quedará en la zona del fallo.
    if not {"medium", "strong"} & set(strengths):
        return Verdict(HypothesisStatus.PROPOSED, "low", "Baja: solo hay indicios.")

    # Alta: una fuerte y otra más, de herramientas distintas.
    if "strong" in strengths and len({tools[link.fact_id] for link in supports}) > 1:
        if proven:
            return Verdict(
                HypothesisStatus.CONFIRMED, "high", "Confirmada: ha superado su prueba."
            )
        return Verdict(
            HypothesisStatus.SUPPORTED, "high", "Alta: la apoyan varias comprobaciones distintas."
        )

    # Media: una fuerte o dos medias.
    if "strong" in strengths or strengths.count("medium") > 1:
        return Verdict(
            HypothesisStatus.SUPPORTED, "medium", "Media: encaja con lo que se ve, falta la prueba."
        )
    return Verdict(
        HypothesisStatus.SUPPORTED, "low", "Baja: solo la apoya una comprobación."
    )
