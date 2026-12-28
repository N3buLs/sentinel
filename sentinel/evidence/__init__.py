"""Motor de evidencias: convierte los hechos en un diagnóstico. No usa IA."""

from .engine import Conclusion, conclude

__all__ = ["Conclusion", "conclude"]
