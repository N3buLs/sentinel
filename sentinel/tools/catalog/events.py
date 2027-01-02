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


# --- event.wifi_drops: cortes del wifi ---

MANY_DROPS = 4  # uno suelto es normal: al cambiar de sitio o de red


class WifiDropsParams(Strict):
    hours: int = Field(default=3, ge=1, le=72)


class WifiDropRow(Strict):
    time: AwareDatetime
    sleeping: bool  # se cortó porque el equipo se suspendió


def read_wifi_drops(rows: list[WifiDropRow]) -> list[dict[str, Any]]:
    drops = [row for row in rows if not row.sleeping]
    if not drops:
        return [COMMON | {
            "kind": "event.no_wifi_drops", "subject": "Wi-Fi", "label": "Cortes del wifi",
            "data": {}, "text": "Solo se ha cortado al suspender el equipo",
        }]
    many = len(drops) >= MANY_DROPS
    return [COMMON | {
        "kind": "event.wifi_drops", "subject": "Wi-Fi", "label": "Cortes del wifi",
        "data": {"count": len(drops), "many": many},
        "text": f"El wifi se ha cortado {len(drops)} {'vez' if len(drops) == 1 else 'veces'}",
        "relevant": many, "occurred_at": max(row.time for row in drops),
    }]


def no_wifi_drops(params: WifiDropsParams) -> dict[str, Any]:
    return COMMON | {
        "kind": "event.no_wifi_drops", "subject": "Wi-Fi", "label": "Cortes del wifi",
        "data": {}, "text": f"El wifi no se ha cortado en {params.hours} horas",
    }


WIFI_DROPS = ToolSpec(
    name="event.wifi_drops",
    label="Eventos del wifi",
    script="event_wifi_drops.ps1",
    allowed_agents=frozenset({"event"}),
    timeout_s=20,
    params=WifiDropsParams,
    row=WifiDropRow,
    read=read_wifi_drops,
    nothing=no_wifi_drops,
)


# --- event.disk_errors: errores de los discos ---

class DiskErrorsParams(Strict):
    days: int = Field(default=7, ge=1, le=30)


class DiskErrorRow(Strict):
    event: int
    time: AwareDatetime


def read_disk_errors(rows: list[DiskErrorRow]) -> list[dict[str, Any]]:
    many = len(rows) > 1
    return [{
        "kind": "event.disk_error", "subject": "Discos", "category": "event",
        "label": "Errores de disco", "data": {"count": len(rows)},
        "text": f"Windows ha apuntado {len(rows)} {'errores' if many else 'error'} de disco",
        "relevant": True, "occurred_at": max(row.time for row in rows),
    }]


def no_disk_errors(params: DiskErrorsParams) -> dict[str, Any]:
    return {
        "kind": "event.no_disk_errors", "subject": "Discos", "category": "event",
        "label": "Errores de disco", "data": {},
        "text": f"Sin errores de disco en {params.days} días",
    }


DISK_ERRORS = ToolSpec(
    name="event.disk_errors",
    label="Eventos de disco",
    script="event_disk_errors.ps1",
    allowed_agents=frozenset({"event"}),
    timeout_s=20,
    params=DiskErrorsParams,
    row=DiskErrorRow,
    read=read_disk_errors,
    nothing=no_disk_errors,
)


# --- event.app_hangs: programas que han dejado de responder ---

class AppHangsParams(Strict):
    hours: int = Field(default=24, ge=1, le=168)


class AppHangRow(Strict):
    program: str
    time: AwareDatetime


def read_app_hangs(rows: list[AppHangRow]) -> list[dict[str, Any]]:
    groups: dict[str, list[AppHangRow]] = defaultdict(list)
    for row in rows:
        groups[row.program].append(row)
    return [{
        "kind": "event.app_hang", "subject": program, "category": "event",
        "label": "Programas bloqueados", "data": {"count": len(group)},
        "text": f"{program} ha dejado de responder {len(group)} {'vez' if len(group) == 1 else 'veces'}",
        "relevant": True, "occurred_at": max(row.time for row in group),
    } for program, group in groups.items()]


def no_app_hangs(params: AppHangsParams) -> dict[str, Any]:
    return {
        "kind": "event.no_app_hangs", "subject": "Programas", "category": "event",
        "label": "Programas bloqueados", "data": {},
        "text": f"Ningún programa bloqueado en {params.hours} horas",
    }


APP_HANGS = ToolSpec(
    name="event.app_hangs",
    label="Eventos de programas",
    script="event_app_hangs.ps1",
    allowed_agents=frozenset({"event"}),
    timeout_s=20,
    params=AppHangsParams,
    row=AppHangRow,
    read=read_app_hangs,
    nothing=no_app_hangs,
)
