"""Eventos: los avisos que cuentan a la pantalla qué está pasando de verdad.

Van numerados. Si a la página le falta un número, sabe que ha perdido un aviso
y puede volver a pedirlo.
"""

from collections.abc import Callable
from enum import StrEnum
from typing import Any

from pydantic import Field

from .domain.base import Strict


class EventType(StrEnum):
    INVESTIGATION_STARTED = "investigation.started"
    INVESTIGATION_PHASE = "investigation.phase"
    INVESTIGATION_FINISHED = "investigation.finished"
    INVESTIGATION_CANCELLED = "investigation.cancelled"
    INVESTIGATION_FAILED = "investigation.failed"
    AGENT_STARTED = "agent.started"
    AGENT_FINISHED = "agent.finished"
    TOOL_STARTED = "tool.started"
    TOOL_FINISHED = "tool.finished"
    TOOL_SKIPPED = "tool.skipped"  # no se ha hecho: lleva el motivo
    EVIDENCE_ADDED = "evidence.added"


class Event(Strict):
    seq: int = Field(ge=1)
    type: EventType
    investigation_id: str
    agent: str | None = None  # vacío cuando habla de toda la investigación
    data: dict[str, Any] = Field(default_factory=dict)


class EventLog:
    """Numera los eventos de una investigación, los guarda y avisa de cada uno."""

    def __init__(self, investigation_id: str, listener: Callable[[Event], None]) -> None:
        self._investigation_id = investigation_id
        self._listener = listener
        self._events: list[Event] = []

    def add(self, type: EventType, agent: str | None = None, **data: Any) -> None:
        event = Event(
            seq=len(self._events) + 1,
            type=type,
            investigation_id=self._investigation_id,
            agent=agent,
            data=data,
        )
        # Primero se guarda y después se avisa: así siempre se puede recuperar.
        self._events.append(event)
        self._listener(event)

    def since(self, seq: int) -> list[Event]:
        """Los eventos posteriores a ese número."""
        return self._events[max(seq, 0):]
