"""Catálogo: la lista cerrada de lo que SENTINEL puede consultar."""

from .connection import NEIGHBORS, PING_GATEWAY, RESOLVE_DNS, TEST_TCP
from .events import SERVICE_ERRORS
from .network import ADAPTERS, DEVICES, IP_CONFIG, PROXY
from .services import SERVICE_DETAIL

CATALOG = {
    spec.name: spec
    for spec in (
        ADAPTERS, DEVICES, IP_CONFIG, PROXY,
        PING_GATEWAY, NEIGHBORS, TEST_TCP, RESOLVE_DNS,
        SERVICE_DETAIL, SERVICE_ERRORS,
    )
}
