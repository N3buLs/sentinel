"""Herramientas de eventos: lo que Windows ha dejado apuntado."""

from collections import defaultdict
from typing import Any

from pydantic import AwareDatetime, Field

from ...domain.base import Strict
from ..spec import ToolSpec
from .services import NETWORK_SERVICES, NetworkService


# --- event.service_errors: servicios que no han arrancado o no contestan ---

class ServiceErrorsParams(Strict):
    names: tuple[NetworkService, ...] = Field(default=NETWORK_SERVICES, min_length=1)
    hours: int = Field(default=24, ge=1, le=168)


class ServiceErrorRow(Strict):
    service: str
    event: int
    time: AwareDatetime


def read_service_errors(rows: list[ServiceErrorRow]) -> list[dict[str, Any]]:
    common = {"kind": "event.service_error", "category": "event", "label": "Eventos de servicios"}
    if not rows:
        return [common | {
            "kind": "event.no_service_errors", "subject": "Servicios de red", "data": {},
            "text": "Sin errores recientes en los servicios de red",
        }]

    # Muchos avisos iguales del mismo servicio cuentan como uno que se repite.
    groups: dict[tuple[str, int], list[ServiceErrorRow]] = defaultdict(list)
    for row in rows:
        groups[row.service, row.event].append(row)
    return [
        common | {
            "subject": service,
            "data": {"event": event, "count": len(group)},
            "text": f"{service} ha fallado {len(group)} {'vez' if len(group) == 1 else 'veces'}",
            "relevant": True,
            "occurred_at": max(row.time for row in group),
        }
        for (service, event), group in groups.items()
    ]


SERVICE_ERRORS = ToolSpec(
    name="event.service_errors",
    label="Eventos de Windows",
    script="event_service_errors.ps1",
    allowed_agents=frozenset({"event"}),
    timeout_s=20,
    params=ServiceErrorsParams,
    row=ServiceErrorRow,
    read=read_service_errors,
)
