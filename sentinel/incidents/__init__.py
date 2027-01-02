"""Un módulo por tipo de avería, con sus reglas y sus causas."""

from ..domain import IncidentType
from .base import Incident, Plan
from .connectivity import CONNECTIVITY
from .connectivity_plan import CONNECTIVITY_PLAN
from .performance import PERFORMANCE
from .performance_plan import PERFORMANCE_PLAN

# Cómo se saca la conclusión
INCIDENTS: dict[IncidentType, Incident] = {
    IncidentType.CONNECTIVITY: CONNECTIVITY,
    IncidentType.PERFORMANCE: PERFORMANCE,
}

# Qué puede consultar cada agente en el equipo. Los tipos que no están aquí todavía son simulados
PLANS: dict[IncidentType, Plan] = {
    IncidentType.CONNECTIVITY: CONNECTIVITY_PLAN,
    IncidentType.PERFORMANCE: PERFORMANCE_PLAN,
}
