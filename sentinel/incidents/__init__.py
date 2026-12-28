"""Un módulo por tipo de avería, con sus reglas y sus causas."""

from ..domain import IncidentType
from .base import Incident
from .connectivity import CONNECTIVITY

INCIDENTS: dict[IncidentType, Incident] = {IncidentType.CONNECTIVITY: CONNECTIVITY}
