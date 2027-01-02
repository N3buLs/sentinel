"""Herramientas de rendimiento: procesador, memoria, disco y programas. Solo miden."""

from collections import defaultdict
from statistics import mean
from typing import Any

from pydantic import Field

from ...domain.base import Strict
from ..spec import ToolSpec

# A partir de aquí se considera que algo va al límite
CPU_HIGH = 85          # % de uso en todas las muestras
DISK_BUSY = 90         # % de tiempo ocupado en todas las muestras
DISK_SLOW_MS = 50      # lo que tarda cada operación
MEMORY_LOW = 10        # % libre
SPACE_LOW = 10         # % libre en la unidad de Windows
STARTING_MINUTES = 5
LONG_UPTIME_DAYS = 7
MIN_DISK_MOVES = 30    # con menos operaciones, el tiempo medio no dice nada

# Lo que se enseña de cada cosa
TOP = 3


def show_gb(value: float) -> str:
    return (f"{value:.0f}" if value >= 100 else f"{value:.1f}").replace(".", ",") + " GB"


def show_memory(mb: float) -> str:
    return show_gb(mb / 1024) if mb >= 1024 else f"{mb:.0f} MB"


# --- system.load: procesador, memoria y disco en varias muestras ---

class LoadRow(Strict):
    cpu_idle: float
    disk_idle: float
    disk_ms: float
    disk_moves: float
    disk_queue: int
    waiting: int
    cores: int = Field(ge=1)
    total_mb: int = Field(ge=1)
    free_mb: int
    pages: int


def read_load(rows: list[LoadRow]) -> list[dict[str, Any]]:
    if not rows:
        return []
    common = {"category": "metric"}
    # Los contadores pueden pasarse un poco de 0 o de 100
    cpu = [min(100, max(0, 100 - row.cpu_idle)) for row in rows]
    disk = [min(100, max(0, 100 - row.disk_idle)) for row in rows]
    waiting, cores = mean(row.waiting for row in rows), rows[0].cores
    total, free = rows[0].total_mb, min(row.free_mb for row in rows)
    moves = sum(row.disk_moves for row in rows)
    latency = sum(row.disk_ms * row.disk_moves for row in rows) / moves if moves else 0
    free_percent = 100 * free / total

    # Un solo pico no cuenta: tiene que estar alto en todas
    peak = max(cpu) >= CPU_HIGH > min(cpu)
    return [
        common | {
            "kind": "cpu.usage", "subject": "Procesador", "label": "Uso del procesador",
            "data": {"percent": round(mean(cpu)), "high": min(cpu) >= CPU_HIGH, "peak": peak},
            "text": f"Procesador al {mean(cpu):.0f} % de media"
                    + (", con un pico" if peak else ""),
            "relevant": min(cpu) >= CPU_HIGH,
        },
        common | {
            "kind": "cpu.queue", "subject": "Procesador", "label": "Tareas en espera",
            "data": {"waiting": round(waiting, 1), "high": waiting > cores},
            "text": f"{waiting:.0f} tareas esperando al procesador",
            "relevant": waiting > cores,
        },
        common | {
            "kind": "memory.available", "subject": "Memoria", "label": "Memoria libre",
            "data": {
                "free_mb": free, "total_mb": total, "low": free_percent < MEMORY_LOW,
                # Windows usa el disco cuando no le cabe todo en la memoria
                "paging": min(row.pages for row in rows) >= 500,
            },
            "text": f"{show_memory(free)} libres de {show_memory(total)}",
            "relevant": free_percent < MEMORY_LOW,
        },
        common | {
            "kind": "disk.activity", "subject": "Disco", "label": "Actividad del disco",
            "data": {
                "percent": round(mean(disk)), "busy": min(disk) >= DISK_BUSY,
                "queue": max(row.disk_queue for row in rows) >= 2,
            },
            "text": f"Disco ocupado el {mean(disk):.0f} % del tiempo",
            "relevant": min(disk) >= DISK_BUSY,
        },
        common | {
            "kind": "disk.latency", "subject": "Disco", "label": "Respuesta del disco",
            "data": {
                "latency_ms": round(latency, 1),
                "slow": moves >= MIN_DISK_MOVES and latency >= DISK_SLOW_MS,
            },
            "text": f"El disco tarda {latency:.1f} ms de media".replace(".", ","),
            "relevant": moves >= MIN_DISK_MOVES and latency >= DISK_SLOW_MS,
        },
    ]


LOAD = ToolSpec(
    name="system.load",
    label="Contadores de rendimiento",
    script="system_load.ps1",
    allowed_agents=frozenset({"system"}),
    timeout_s=30,
    row=LoadRow,
    read=read_load,
)


# --- system.processes: qué programas consumen más ---

class ProcessRow(Strict):
    sample: int
    name: str
    own: bool   # SENTINEL, Ollama y lo que han abierto
    count: int
    cpu: float
    memory_mb: float
    disk_mbs: float


# Piezas de Windows con un nombre que no dice nada
NAMES = {"svchost": "Servicios de Windows", "System": "Núcleo de Windows"}
NOT_PROGRAMS = {"Memory Compression", "Registry"}  # memoria que gestiona Windows


def read_processes(rows: list[ProcessRow]) -> list[dict[str, Any]]:
    samples = sorted({row.sample for row in rows})
    programs: dict[str, dict[int, ProcessRow]] = defaultdict(dict)
    own_cpu: dict[int, float] = defaultdict(float)
    for row in rows:
        if row.own:
            own_cpu[row.sample] += row.cpu
        elif row.name not in NOT_PROGRAMS:
            programs[row.name][row.sample] = row
    if not samples:
        return []

    # Si no sale en una muestra es que no estaba entre los primeros: cuenta como cero.
    def average(name: str, field: str) -> float:
        return sum(getattr(row, field) for row in programs[name].values()) / len(samples)

    def leads(name: str) -> bool:
        """Si es el que más procesador usa en todas las muestras."""
        return all(
            sample in programs[name] and programs[name][sample].cpu
            >= max((p[sample].cpu for p in programs.values() if sample in p), default=0)
            for sample in samples
        )

    facts = []
    for field, kind, label, text, least in (
        ("cpu", "process.cpu", "Programa que más procesador usa", "el {:.0f} % del procesador", 1),
        ("memory_mb", "process.memory", "Programa que más memoria usa", "{} de memoria", 200),
        ("disk_mbs", "process.disk", "Programa que más disco usa", "{:.1f} MB por segundo", 1),
    ):
        first = sorted(programs, key=lambda name: average(name, field), reverse=True)[:TOP]
        for name in first:
            value = average(name, field)
            if value < least:
                continue
            shown = text.format(show_memory(value) if field == "memory_mb" else value)
            if field == "disk_mbs":
                shown = shown.replace(".", ",")
            facts.append({
                "kind": kind, "subject": name, "category": "process", "label": label,
                "data": {"value": round(value, 1), "leads": field == "cpu" and leads(name)},
                "text": f"{NAMES.get(name, name)} usa {shown}",
            })
    facts.append({
        "kind": "process.own", "subject": "SENTINEL", "category": "process",
        "label": "Lo que usa SENTINEL", "data": {"value": round(mean(own_cpu[s] for s in samples), 1)},
        "text": f"El análisis usa el {mean(own_cpu[s] for s in samples):.0f} % del procesador",
    })
    return facts


PROCESSES = ToolSpec(
    name="system.processes",
    label="Lista de procesos",
    script="system_processes.ps1",
    allowed_agents=frozenset({"system"}),
    timeout_s=30,
    row=ProcessRow,
    read=read_processes,
)


# --- system.disk: espacio y salud ---

class PhysicalDisk(Strict):
    name: str
    health: int
    media: int


class DiskRow(Strict):
    drive: str
    size_gb: float = Field(gt=0)
    free_gb: float
    disks: list[PhysicalDisk]


HEALTHY, UNKNOWN_HEALTH = 0, 5


def read_disk(rows: list[DiskRow]) -> list[dict[str, Any]]:
    facts = []
    for row in rows:
        percent = 100 * row.free_gb / row.size_gb
        facts.append({
            "kind": "disk.space", "subject": row.drive, "category": "metric",
            "label": "Espacio libre",
            "data": {
                "free_gb": round(row.free_gb, 1), "percent": round(percent),
                "low": percent < SPACE_LOW, "very_low": row.free_gb < 10,
            },
            "text": f"{show_gb(row.free_gb)} libres en {row.drive} ({percent:.0f} %)",
            "relevant": percent < SPACE_LOW,
        })
        for disk in row.disks:
            if disk.health == UNKNOWN_HEALTH:
                continue  # no se sabe: no se puede decir que esté bien
            good = disk.health == HEALTHY
            facts.append({
                "kind": "disk.health", "subject": disk.name, "category": "configuration",
                "label": "Salud del disco",
                "data": {"healthy": good, "mechanical": disk.media == 3},
                "text": f"{disk.name}: Windows "
                        + ("lo ve sano" if good else "avisa de que está mal"),
                "relevant": not good,
            })
    return facts


DISK = ToolSpec(
    name="system.disk",
    label="Discos",
    script="system_disk.ps1",
    allowed_agents=frozenset({"system"}),
    timeout_s=20,
    row=DiskRow,
    read=read_disk,
)


# --- system.uptime: cuánto lleva encendido ---

class UptimeRow(Strict):
    minutes: int = Field(ge=0)


def show_uptime(minutes: int) -> str:
    for size, one, many in ((1440, "día", "días"), (60, "hora", "horas"), (1, "minuto", "minutos")):
        if minutes >= size:
            amount = minutes // size
            return f"{amount} {one if amount == 1 else many}"
    return "menos de un minuto"


def read_uptime(rows: list[UptimeRow]) -> list[dict[str, Any]]:
    return [{
        "kind": "system.uptime", "subject": "Windows", "category": "configuration",
        "label": "Tiempo desde el último reinicio",
        "data": {"minutes": row.minutes, "starting": row.minutes < STARTING_MINUTES},
        "text": f"Windows se reinició hace {show_uptime(row.minutes)}",
        "relevant": row.minutes < STARTING_MINUTES or row.minutes > LONG_UPTIME_DAYS * 1440,
    } for row in rows]


UPTIME = ToolSpec(
    name="system.uptime",
    label="Sistema",
    script="system_uptime.ps1",
    allowed_agents=frozenset({"system"}),
    timeout_s=15,
    row=UptimeRow,
    read=read_uptime,
)
