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


COMMON = {"category": "event", "label": "Eventos de servicios"}


def read_service_errors(rows: list[ServiceErrorRow]) -> list[dict[str, Any]]:
    # Muchos avisos iguales del mismo servicio cuentan como uno que se repite.
    groups: dict[tuple[str, int], list[ServiceErrorRow]] = defaultdict(list)
    for row in rows:
        groups[row.service, row.event].append(row)
    return [
        COMMON | {
            "kind": "event.service_error",
            "subject": service,
            "data": {"event": event, "count": len(group)},
            "text": f"{service} ha fallado {len(group)} {'vez' if len(group) == 1 else 'veces'}",
            "relevant": True,
            "occurred_at": max(row.time for row in group),
        }
        for (service, event), group in groups.items()
    ]


def no_service_errors(params: ServiceErrorsParams) -> dict[str, Any]:
    if params.names == NETWORK_SERVICES:
        subject, text = "Servicios de red", "Sin errores recientes en los servicios de red"
    else:
        subject = ", ".join(params.names)
        text = f"{subject}: sin errores en los últimos {params.hours // 24} días"
    return COMMON | {
        "kind": "event.no_service_errors", "subject": subject, "data": {}, "text": text,
    }


SERVICE_ERRORS = ToolSpec(
    name="event.service_errors",
    label="Eventos de Windows",
    script="event_service_errors.ps1",
    allowed_agents=frozenset({"event"}),
    timeout_s=20,
    params=ServiceErrorsParams,
    row=ServiceErrorRow,
    read=read_service_errors,
    nothing=no_service_errors,
)
