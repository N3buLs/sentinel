"""Un módulo por tipo de avería, con sus reglas y sus causas."""

from collections.abc import Callable

from ..domain import IncidentType
from .base import Incident, Work
from .connectivity import CONNECTIVITY
from .connectivity_plan import plan_connectivity

# Cómo se saca la conclusión
INCIDENTS: dict[IncidentType, Incident] = {IncidentType.CONNECTIVITY: CONNECTIVITY}

# Qué puede consultar cada agente en el equipo. Los tipos que no están aquí todavía son simulados
PLANS: dict[IncidentType, Callable[[str | None], dict[str, Work]]] = {
    IncidentType.CONNECTIVITY: plan_connectivity,
}
