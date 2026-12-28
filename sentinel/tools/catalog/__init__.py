"""Catálogo: la lista cerrada de lo que SENTINEL puede consultar."""

from .network import ADAPTERS, IP_CONFIG

CATALOG = {spec.name: spec for spec in (ADAPTERS, IP_CONFIG)}
