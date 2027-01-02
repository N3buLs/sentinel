"""Modelos de datos de SENTINEL.

Definen qué es cada cosa (un hecho, una hipótesis, un diagnóstico...) y rechazan
los datos que no cumplen las reglas. No dependen de ninguna otra parte del programa.
"""

# Se reúnen aquí para poder escribir: from sentinel.domain import Fact
from .evidence import EvidenceLink, Hypothesis, HypothesisStatus, PendingCheck
from .facts import Fact, FactContent, Limitation, Source, ToolRun, ToolStatus
from .investigation import (
    AiNotes,
    AnalysisMode,
    Diagnosis,
    IncidentType,
    Investigation,
    InvestigationStatus,
    Metric,
    ResponseLevel,
    Severity,
)

__all__ = [
    "AiNotes",
    "AnalysisMode",
    "Diagnosis",
    "EvidenceLink",
    "Fact",
    "FactContent",
    "Hypothesis",
    "HypothesisStatus",
    "IncidentType",
    "Investigation",
    "InvestigationStatus",
    "Limitation",
    "Metric",
    "PendingCheck",
    "ResponseLevel",
    "Severity",
    "Source",
    "ToolRun",
    "ToolStatus",
]
