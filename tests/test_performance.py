"""Tests de Rendimiento: lo que lee cada consulta y cuándo salta cada regla. Datos inventados."""

from datetime import UTC, datetime
from itertools import count, product

import pytest

from sentinel.domain import IncidentType, Investigation, ResponseLevel, Severity, Source, ToolRun
from sentinel.evidence import conclude
from sentinel.incidents import INCIDENTS, PLANS
from sentinel.tools.catalog import CATALOG
from sentinel.tools.registry import make_facts

NOW = datetime(2026, 12, 31, 10, 0, tzinfo=UTC)
PERFORMANCE = IncidentType.PERFORMANCE
CONFIRMED, PROBABLE = ResponseLevel.CONFIRMED_CAUSE, ResponseLevel.PROBABLE_CAUSE
FINE = ResponseLevel.RULED_OUT


# --- Piezas de un equipo ---

def load(cpu=(10, 12, 8), waiting=0, free_mb=8000, pages=10, disk=5, disk_ms=1.0, queue=0):
    return [{
        "cpu_idle": 100 - value, "disk_idle": 100 - disk, "disk_ms": disk_ms, "disk_moves": 50,
        "disk_queue": queue, "waiting": waiting, "cores": 8, "total_mb": 16000,
        "free_mb": free_mb, "pages": pages,
    } for value in cpu]


def program(name="editor", cpu=5, memory=500, disk=0.0, own=False, samples=(1, 2, 3)):
    return [{
        "sample": sample, "name": name, "own": own, "count": 1,
        "cpu": cpu, "memory_mb": memory, "disk_mbs": disk,
    } for sample in samples]


def disk(free_gb=200, health=0, media=4):
    return [{
        "drive": "C:", "size_gb": 500, "free_gb": free_gb,
        "disks": [{"name": "Disco", "health": health, "media": media}],
    }]


def hang(name="editor.exe"):
    return {"program": name, "time": NOW}


DISK_ERROR = {"event": 7, "time": NOW}
HEALTHY = {
    "system.load": load(), "system.processes": program(), "system.disk": disk(),
    "system.uptime": [{"minutes": 600}], "event.disk_errors": [], "event.app_hangs": [],
}


def diagnose(**changes):
    answers = HEALTHY | {name.replace("_", ".", 1): rows for name, rows in changes.items()}
    runs, facts, numbers = [], [], count(1)
    for tool, rows in answers.items():
        if rows is None:
            continue  # no se ha podido consultar
        spec = CATALOG[tool]
        run = ToolRun(
            id=f"R{len(runs) + 1}", tool=tool, agent=min(spec.allowed_agents), status="ok",
            source=Source.SIMULATED, started_at=NOW, duration_ms=1,
        )
        runs.append(run)
        facts += make_facts(spec, [spec.row.model_validate(r) for r in rows], run, NOW, numbers)
    result = conclude(PERFORMANCE, runs, facts, [])
    # Al crear la investigación, los modelos comprueban que todo encaja y está demostrado.
    Investigation(
        id="INV-0001", description="Prueba", incident_type=PERFORMANCE, status="completed",
        mode="rules", source="simulated", started_at=NOW, runs=runs, facts=result.facts,
        hypotheses=result.hypotheses, pending_checks=result.pending_checks,
        limitations=result.limitations, diagnosis=result.diagnosis,
    )
    return result


FULL = load(cpu=(95, 92, 99))
QUEUE = load(cpu=(95, 92, 99), waiting=20)


# --- Cada regla salta cuando debe ---

FIRES = {
    "R01 saturado": (CONFIRMED, "El procesador está saturado", {"system_load": QUEUE}),
    "R01 sin cola": (PROBABLE, "El procesador está saturado", {"system_load": FULL}),
    "R02 un programa": (CONFIRMED, "Un programa está ocupando el procesador",
                        {"system_load": FULL, "system_processes": program(cpu=70)}),
    "R02 sin llegar al límite": (PROBABLE, "Un programa está ocupando el procesador",
                                 {"system_processes": program(cpu=60)}),
    "R08 memoria": (PROBABLE, "Queda muy poca memoria libre", {"system_load": load(free_mb=900)}),
    "R08 usando el disco": (CONFIRMED, "Queda muy poca memoria libre", {
        "system_load": load(free_mb=900, pages=2000), "system_processes": program(memory=7000),
    }),
    "R13 disco": (PROBABLE, "El disco está saturado", {"system_load": load(disk=97)}),
    "R13 con cola": (CONFIRMED, "El disco está saturado", {
        "system_load": load(disk=97, queue=4), "system_processes": program(disk=90),
    }),
    "R15 disco lento": (PROBABLE, "El disco responde muy despacio",
                        {"system_load": load(disk_ms=80)}),
    "R17 salud": (PROBABLE, "El disco puede estar fallando", {"system_disk": disk(health=1)}),
    "R17 y R19": (CONFIRMED, "El disco puede estar fallando",
                  {"system_disk": disk(health=2), "event_disk_errors": [DISK_ERROR, DISK_ERROR]}),
    "R18 espacio": (PROBABLE, "Queda poco espacio en el disco de Windows",
                    {"system_disk": disk(free_gb=30)}),
    "R20 actualización": (PROBABLE, "Windows se está actualizando",
                          {"system_load": FULL, "system_processes": program("TiWorker", cpu=60)}),
    "R21 antivirus": (PROBABLE, "El antivirus está analizando el equipo",
                      {"system_load": load(disk=95), "system_processes": program("MsMpEng", disk=80)}),
    "R27 arrancando": (PROBABLE, "Windows todavía está arrancando",
                       {"system_load": FULL, "system_uptime": [{"minutes": 2}]}),
    "R32 bloqueo": (PROBABLE, "Un programa se ha quedado bloqueado", {"event_app_hangs": [hang()]}),
}


@pytest.mark.parametrize("level, title, changes", FIRES.values(), ids=FIRES)
def test_rule_finds_the_cause(level, title, changes):
    result = diagnose(**changes)
    assert (result.diagnosis.title, result.diagnosis.level) == (title, level)
    assert bool(result.pending_checks) is (level is not CONFIRMED)


# --- Casos parecidos en los que NO debe saltar ---

DOES_NOT_FIRE = {
    "todo bien": {},
    "R05 un solo pico": {"system_load": load(cpu=(99, 20, 15))},
    "R02 solo un momento": {"system_processes": [*program(cpu=90, samples=(1,)), *program("otro")]},
    "R09 mucha memoria, pero sobra": {"system_processes": program(memory=7000)},
    "R13 disco ocupado a ratos": {"system_load": [*load(disk=97)[:2], *load(disk=20)[:1]]},
    "R15 pocas operaciones": {"system_load": [r | {"disk_moves": 2} for r in load(disk_ms=80)]},
    "R16 mecánico, pero rápido": {"system_disk": disk(media=3)},
    "R21 antivirus en reposo": {"system_processes": program("MsMpEng", cpu=3)},
    "R27 recién encendido y tranquilo": {"system_uptime": [{"minutes": 2}]},
    "R34 el que consume es SENTINEL": {"system_processes": program("python", cpu=80, own=True)},
}


@pytest.mark.parametrize("changes", DOES_NOT_FIRE.values(), ids=DOES_NOT_FIRE)
def test_rule_does_not_blame_without_reason(changes):
    diagnosis = diagnose(**changes).diagnosis
    assert (diagnosis.level, diagnosis.coverage) == (FINE, "full")


# --- Varias cosas a la vez ---

def test_two_causes_that_tie_are_both_shown():
    result = diagnose(system_load=load(cpu=(95, 92, 99), free_mb=900))
    assert result.diagnosis.title == "Hay dos causas posibles"


def test_a_failing_disk_goes_first():
    result = diagnose(system_load=load(disk=97, queue=4), system_disk=disk(health=2))
    assert result.diagnosis.title == "El disco puede estar fallando"
    assert result.diagnosis.severity is Severity.CRITICAL


def test_what_could_not_be_read_is_not_fine():
    diagnosis = diagnose(system_load=None).diagnosis
    assert (diagnosis.level, diagnosis.coverage) == (FINE, "partial")


def test_an_unknown_health_is_not_called_healthy():
    facts = diagnose(system_disk=disk(health=5)).facts
    assert not any(fact.kind == "disk.health" for fact in facts)


def test_a_bad_disk_without_errors_makes_events_look_further():
    view = INCIDENTS[PERFORMANCE].view
    more = PLANS[PERFORMANCE].more
    task, = more(view(diagnose(system_disk=disk(health=2)).facts))
    assert task.requests[0].params == {"days": 30}
    assert more(view(diagnose().facts)) == []


def test_every_combination_has_an_honest_answer():
    options = {
        "system_load": [None, load(), FULL, QUEUE, load(free_mb=900), load(disk=97), load(disk_ms=80)],
        "system_processes": [None, program(), program(cpu=70), program("TiWorker", cpu=60, disk=80)],
        "system_disk": [None, disk(), disk(free_gb=5), disk(health=2)],
        "system_uptime": [None, [{"minutes": 2}], [{"minutes": 90_000}]],
        "event_disk_errors": [None, [], [DISK_ERROR]],
        "event_app_hangs": [[], [hang()]],
    }
    for values in product(*options.values()):
        answers = dict(zip(options, values, strict=True))
        diagnosis = diagnose(**answers).diagnosis
        if diagnosis.coverage == "full" and diagnosis.level is FINE:
            # Nunca se dice que va bien sin haber medido, ni con algo al límite.
            assert answers["system_load"] == load() and answers["system_disk"]


# --- Lo que se enseña ---

def test_programs_with_many_processes_are_shown_once():
    spec = CATALOG["system.processes"]
    facts = spec.read([spec.row.model_validate(r) for r in program("svchost", cpu=20)])
    assert [f["text"] for f in facts if f["kind"] == "process.cpu"] == [
        "Servicios de Windows usa el 20 % del procesador"
    ]


@pytest.mark.parametrize("minutes, text", [
    (0, "menos de un minuto"), (1, "1 minuto"), (90, "1 hora"), (2880, "2 días"),
])
def test_uptime_is_easy_to_read(minutes, text):
    fact, = CATALOG["system.uptime"].read([CATALOG["system.uptime"].row(minutes=minutes)])
    assert fact["text"] == f"Windows se reinició hace {text}"
