"""Catálogo: la lista cerrada de lo que SENTINEL puede consultar."""

from .connection import NEIGHBORS, PING_GATEWAY, RESOLVE_DNS, TEST_TCP
from .events import APP_HANGS, DISK_ERRORS, SERVICE_ERRORS, WIFI_DROPS
from .network import ADAPTERS, DEVICES, IP_CONFIG, PROXY
from .services import SERVICE_DETAIL
from .system import DISK, LOAD, PROCESSES, UPTIME

CATALOG = {
    spec.name: spec
    for spec in (
        ADAPTERS, DEVICES, IP_CONFIG, PROXY,
        PING_GATEWAY, NEIGHBORS, TEST_TCP, RESOLVE_DNS,
        SERVICE_DETAIL, SERVICE_ERRORS, WIFI_DROPS,
        LOAD, PROCESSES, DISK, UPTIME, DISK_ERRORS, APP_HANGS,
    )
}
