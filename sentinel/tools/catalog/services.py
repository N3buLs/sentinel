"""Herramientas de servicios de Windows. Solo los miran: no arrancan ni detienen ninguno."""

from typing import Any, Literal

from pydantic import Field

from ...domain.base import Strict
from ..spec import ToolSpec

# Los servicios que hacen falta para tener red. No se puede preguntar por otros.
NetworkService = Literal["Dhcp", "Dnscache", "netprofm", "NlaSvc", "nsi", "WlanSvc"]
NETWORK_SERVICES: tuple[NetworkService, ...] = (
    "Dhcp", "Dnscache", "netprofm", "NlaSvc", "nsi", "WlanSvc",
)


# --- service.detail: estado de los servicios ---

class ServiceParams(Strict):
    names: tuple[NetworkService, ...] = Field(default=NETWORK_SERVICES, min_length=1)


class ServiceRow(Strict):
    name: str
    title: str
    running: bool
    start: str


def read_services(rows: list[ServiceRow]) -> list[dict[str, Any]]:
    common = {"kind": "service.state", "category": "configuration", "label": "Servicio de Windows"}
    # Uno manual parado es normal: Windows lo arranca cuando hace falta.
    stopped = [row for row in rows if not row.running and row.start != "Manual"]
    facts = [
        common | {
            "subject": row.name,
            "data": {"running": False, "start": row.start},
            "text": f"{row.title}: {'desactivado' if row.start == 'Disabled' else 'parado'}",
            "relevant": True,
        }
        for row in stopped
    ]
    if rows and not stopped:
        facts.append(common | {
            "kind": "service.all_ok",
            "subject": "Servicios de red",
            "data": {"names": [row.name for row in rows]},
            "text": "Los servicios de red están como deben",
        })
    return facts


SERVICE_DETAIL = ToolSpec(
    name="service.detail",
    label="Servicios de Windows",
    script="service_detail.ps1",
    allowed_agents=frozenset({"system"}),
    timeout_s=15,
    params=ServiceParams,
    row=ServiceRow,
    read=read_services,
)
