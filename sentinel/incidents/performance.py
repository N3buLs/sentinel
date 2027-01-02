"""Rendimiento: las reglas del catálogo (R01, R02...). Solo miran hechos y dan señales.

Aunque nada vaya al límite, las evidencias enseñan siempre qué programas consumen más.
"""

from collections.abc import Iterator

from ..domain import Fact, Limitation
from .base import Incident, Rule, Signal, View
from .performance_causes import CAUSES

HALF_CPU = 50       # % del procesador: un programa que usa más de la mitad
BIG_MEMORY = 30     # % de la memoria total
BUSY_WRITER = 20    # MB por segundo

# Tareas conocidas que cargan el equipo un rato y terminan solas. Por el nombre de su proceso
KNOWN = {
    "updating": {"tiworker", "trustedinstaller", "mousocoreworker", "wuauclt", "wuaucltcore"},
    "antivirus": {"msmpeng", "mpdefendercoreservice", "avastsvc", "avgsvc", "bdservicehost", "ekrn"},
    "indexing": {"searchindexer", "searchprotocolhost", "searchfilterhost"},
    "syncing": {"onedrive", "dropbox", "googledrivefs", "icloudservices", "megasync"},
}


def known_task(fact: Fact) -> str | None:
    name = fact.subject.lower()
    return next((task for task, names in KNOWN.items() if name in names), None)


# --- Lo que preguntan las reglas ---

class PerformanceView(View):
    def __init__(self, facts: list[Fact]) -> None:
        super().__init__(facts)
        self.cpu = self.of("cpu.usage")
        self.queue = self.of("cpu.queue")
        self.memory = self.of("memory.available")
        self.disk = self.of("disk.activity")
        self.latency = self.of("disk.latency")
        self.space = self.of("disk.space")
        self.uptime = self.of("system.uptime")

    @staticmethod
    def having(facts: list[Fact], field: str) -> list[Fact]:
        return [fact for fact in facts if fact.data[field]]

    @property
    def cpu_high(self) -> list[Fact]:
        return self.having(self.cpu, "high")

    @property
    def memory_low(self) -> list[Fact]:
        return self.having(self.memory, "low")

    @property
    def disk_busy(self) -> list[Fact]:
        return self.having(self.disk, "busy")

    @property
    def disk_errors(self) -> list[Fact]:
        return self.of("event.disk_error")

    @property
    def bad_disks(self) -> list[Fact]:
        return [fact for fact in self.of("disk.health") if not fact.data["healthy"]]

    @property
    def cpu_leaders(self) -> list[Fact]:
        """El programa que va primero en todas las muestras y usa más de la mitad."""
        return [
            fact for fact in self.having(self.of("process.cpu"), "leads")
            if fact.data["value"] >= HALF_CPU
        ]

    @property
    def disk_leaders(self) -> list[Fact]:
        return [fact for fact in self.of("process.disk")[:1] if fact.data["value"] >= BUSY_WRITER]

    @property
    def big_programs(self) -> list[Fact]:
        total = self.memory[0].data["total_mb"] if self.memory else None
        return [
            fact for fact in self.of("process.memory")
            if total and 100 * fact.data["value"] / total >= BIG_MEMORY
        ]

    def is_good(self, fact: Fact) -> bool:
        # Que un programa use poco no demuestra nada: es información.
        return not fact.kind.startswith("process.")

    def all_works(self) -> bool:
        return bool(self.cpu and self.memory and self.disk and self.space)

    def broken_area(self) -> str | None:
        return None  # sin una causa, no hay ninguna parte a la que señalar


# --- Reglas del procesador ---

def busy_cpu(pc: PerformanceView) -> Iterator[Signal]:
    # Si hay un programa al que señalar, la causa es ese programa.
    if pc.cpu_leaders:
        return
    for fact in pc.cpu_high:
        yield Signal("cpu", fact, "strong", "No baja del 85 % en ninguna muestra.")
        for waiting in pc.having(pc.queue, "high"):
            yield Signal("cpu", waiting, "medium", "Hay tareas haciendo cola.")
        # Se enseña quién usa más, aunque ninguno llegue a la mitad
        for program in pc.of("process.cpu"):
            yield Signal("cpu", program, "medium", "Es de los que más usan.")


def one_program_cpu(pc: PerformanceView) -> Iterator[Signal]:
    for program in pc.cpu_leaders:
        if known_task(program):
            continue
        yield Signal("program_cpu", program, "strong", "Usa más de la mitad del procesador.")
        for fact in pc.cpu_high:
            yield Signal("program_cpu", fact, "strong", "El procesador está al límite.")


def known_tasks(pc: PerformanceView) -> Iterator[Signal]:
    # Solo se culpa a una tarea conocida si es la primera y algo va cargado por ella.
    for program in pc.cpu_leaders:
        if task := known_task(program):
            yield Signal(task, program, "strong", "Es lo que más procesador usa.")
            for fact in pc.cpu_high:
                yield Signal(task, fact, "medium", "El procesador está al límite.")
    for program in pc.disk_leaders:
        if (task := known_task(program)) and pc.disk_busy:
            yield Signal(task, program, "medium", "Es lo que más disco usa.")
            for fact in pc.disk_busy:
                yield Signal(task, fact, "medium", "El disco no para.")


# --- Reglas de la memoria ---

def low_memory(pc: PerformanceView) -> Iterator[Signal]:
    for fact in pc.memory_low:
        yield Signal("memory", fact, "strong", "Queda menos del 10 % libre.")
        for program in pc.big_programs:
            yield Signal("memory", program, "medium", "Ocupa una parte muy grande.")


# --- Reglas del disco ---

def failing_disk(pc: PerformanceView) -> Iterator[Signal]:
    for fact in pc.bad_disks:
        yield Signal("failing_disk", fact, "strong", "Windows avisa de que está mal.")
    for fact in pc.disk_errors:
        # Un error suelto puede ser un cable o un USB mal quitado.
        strength = "strong" if fact.data["count"] > 1 else "medium"
        yield Signal("failing_disk", fact, strength, "Windows no ha podido leer o escribir bien.")


def busy_disk(pc: PerformanceView) -> Iterator[Signal]:
    if any(known_task(program) for program in pc.disk_leaders):
        return
    for fact in pc.disk_busy:
        yield Signal("disk", fact, "strong", "Está ocupado casi todo el tiempo.")
        for program in pc.disk_leaders:
            yield Signal("disk", program, "medium", "Es lo que más disco usa.")


def slow_disk(pc: PerformanceView) -> Iterator[Signal]:
    slow = pc.having(pc.latency, "slow")
    for fact in slow:
        yield Signal("slow_disk", fact, "medium", "Cada operación tarda demasiado.")
    if slow:
        for fact in pc.having(pc.of("disk.health"), "mechanical"):
            yield Signal("slow_disk", fact, "medium", "Es un disco mecánico, más lento.")


def low_space(pc: PerformanceView) -> Iterator[Signal]:
    for fact in pc.having(pc.space, "low"):
        strength = "strong" if fact.data["very_low"] else "medium"
        yield Signal("space", fact, strength, "Windows necesita espacio para trabajar.")


# --- Reglas del momento ---

def just_started(pc: PerformanceView) -> Iterator[Signal]:
    # Recién encendido es normal que vaya cargado, pero solo se dice si lo está.
    busy = pc.cpu_high + pc.disk_busy
    for fact in pc.having(pc.uptime, "starting") if busy else ():
        yield Signal("starting", fact, "strong", "Windows todavía está arrancando.")
        for load in busy:
            yield Signal("starting", load, "medium", "Es lo normal al encender.")


def frozen_program(pc: PerformanceView) -> Iterator[Signal]:
    for fact in pc.of("event.app_hang"):
        yield Signal("frozen", fact, "medium", "Windows ha apuntado el bloqueo.")


# --- Todo junto ---

PERFORMANCE = Incident(
    view=PerformanceView,
    rules=(
        Rule("R01", busy_cpu),
        Rule("R02", one_program_cpu),
        Rule("R08", low_memory),
        Rule("R13", busy_disk),
        Rule("R15", slow_disk),
        Rule("R17", failing_disk),
        Rule("R18", low_space),
        Rule("R20", known_tasks),
        Rule("R27", just_started),
        Rule("R32", frozen_program),
    ),
    causes=CAUSES,
    works_title="Ahora mismo el equipo va desahogado",
    works_summary="Ni el procesador, ni la memoria, ni el disco están al límite en este momento.",
    works_steps=(
        "Repetir el diagnóstico justo cuando el equipo vaya lento.",
        "Mirar en las evidencias qué programas consumen más.",
        "Si solo va lento internet, elegir el diagnóstico de Conectividad.",
    ),
    works_unknown=(
        Limitation(
            subject="El momento de la lentitud",
            reason="No ocurría durante el análisis, que mide unos segundos.",
        ),
    ),
)
