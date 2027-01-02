"""Las causas de Rendimiento: cuándo se confirma cada una y qué se le dice a la persona.

Las del mismo orden no se explican entre sí: si coinciden, se enseñan las dos.
"""

from ..domain import Limitation, Metric, Severity
from .base import Cause

SLOW = "Moderado: el equipo va lento, pero se puede usar."
VERY_SLOW = "Alto: el equipo está al límite y cuesta usarlo."
DATA_AT_RISK = "Crítico: si el disco falla del todo, se pueden perder archivos."

REPEAT = "Repetir el diagnóstico cuando termine, para ver si ha mejorado."
WAIT = "Dejar el equipo encendido y esperar a que termine."
TASK_MANAGER = "Verlo en el Administrador de tareas (Ctrl + Mayús + Esc)."

WHY_SO_MUCH = Limitation(
    subject="El motivo del consumo", reason="No se sabe por qué el programa necesita tanto."
)


# --- Cifras destacadas ---

def impact(value: str) -> Metric:
    return Metric(kind="impact", name="Impacto en el equipo", value=value)


def first(facts: list, name: str, show, value: str) -> list[Metric]:
    """La cifra del primer hecho, si lo hay, junto al impacto."""
    shown = [Metric(kind="cpu", name=name, value=show(facts[0]))] if facts else []
    return [*shown, impact(value)]


def program_share(pc) -> list[Metric]:
    return first(pc.cpu_leaders, "Consumo del programa", lambda f: f"{f.data['value']:.0f} %", "Alto")


def cpu_share(pc) -> list[Metric]:
    return first(pc.cpu, "Uso del procesador", lambda f: f"{f.data['percent']} %", "Alto")


def disk_share(pc) -> list[Metric]:
    return first(pc.disk, "Disco ocupado", lambda f: f"{f.data['percent']} %", "Alto")


def free_memory(pc) -> list[Metric]:
    def percent(fact) -> str:
        return f"{100 * fact.data['free_mb'] / fact.data['total_mb']:.0f} %"
    return first(pc.memory, "Memoria libre", percent, "Alto")


def free_space(pc) -> list[Metric]:
    return first(pc.space, "Espacio libre", lambda f: f"{f.data['percent']} %", "Moderado")


def background(title: str, summary: str, detail: str, *steps: str) -> Cause:
    """Una tarea conocida que carga el equipo un rato: se parecen todas."""
    return Cause(
        order=10, stops=False, title=title, summary=summary, detail=detail,
        area="Una tarea en segundo plano",
        severity=Severity.MODERATE, severity_reason=SLOW,
        next_steps=(WAIT, *steps, REPEAT),
        pending="ver si el equipo mejora cuando termine.",
        metrics=lambda pc: [impact("Moderado")],
    )


# --- Causas ---

CAUSES = {
    # R17 y R19
    "failing_disk": Cause(
        order=0, stops=False,
        title="El disco puede estar fallando",
        summary="Windows ha tenido problemas para leer o guardar datos en un disco.",
        detail="Un disco que falla hace esperar a todo el equipo y puede perder archivos.",
        area="Un disco del equipo",
        severity=Severity.CRITICAL, severity_reason=DATA_AT_RISK,
        next_steps=(
            "Hacer ya una copia de los archivos importantes en otro disco o en la nube.",
            "Si es un disco externo, probar con otro cable y otro puerto.",
            "Llevar el equipo a revisar antes de seguir usándolo mucho.",
        ),
        pending="revisar el disco con el programa de su fabricante.",
        confirmed_by=lambda pc: bool(pc.bad_disks and pc.disk_errors),
        proof="Windows ve mal el disco y además ha apuntado errores al usarlo.",
        metrics=lambda pc: [impact("Crítico")],
    ),
    # R27
    "starting": Cause(
        order=5, stops=False,
        title="Windows todavía está arrancando",
        summary="El equipo se ha encendido hace muy poco y aún está cargando programas.",
        detail="En los primeros minutos es normal que el procesador y el disco no paren.",
        area="El arranque de Windows",
        severity=Severity.LOW, severity_reason="Bajo: se pasa solo en unos minutos.",
        next_steps=(
            "Esperar unos cinco minutos y repetir el diagnóstico.",
            "Si siempre tarda mucho, revisar qué programas se abren al iniciar.",
        ),
        pending="ver si la carga baja dentro de unos minutos.",
        metrics=lambda pc: [impact("Bajo")],
    ),
    # R02
    "program_cpu": Cause(
        order=10, stops=False,
        title="Un programa está ocupando el procesador",
        summary="Un solo programa usa más de la mitad del procesador y deja poco para los demás.",
        detail="Ha sido el primero en todas las muestras. En las evidencias se ve cuál es.",
        area="Un programa",
        severity=Severity.HIGH, severity_reason=VERY_SLOW,
        next_steps=(
            "Guardar el trabajo, cerrar ese programa y volver a abrirlo.",
            TASK_MANAGER,
            "Si vuelve a pasar, actualizar el programa.",
        ),
        pending="ver si el equipo mejora al cerrar ese programa.",
        confirmed_by=lambda pc: bool(pc.cpu_high and pc.cpu_leaders),
        proof="El procesador está al límite y ese programa usa más de la mitad.",
        unknown=WHY_SO_MUCH,
        metrics=program_share,
    ),
    # R20 a R23
    "updating": background(
        "Windows se está actualizando",
        "Windows está instalando actualizaciones en segundo plano.",
        "Es una tarea normal. Usa mucho el equipo mientras dura y después termina sola.",
        "Reiniciar cuando Windows lo pida.",
    ),
    "antivirus": background(
        "El antivirus está analizando el equipo",
        "El antivirus está revisando archivos y usa buena parte del equipo.",
        "Es una tarea normal que termina sola. No hay que desactivar el antivirus.",
        "Si ocurre siempre a la misma hora, cambiar la hora del análisis.",
    ),
    "indexing": background(
        "Windows está preparando el buscador",
        "Windows está leyendo los archivos para poder encontrarlos después.",
        "Suele ocurrir al copiar muchos archivos o después de una actualización.",
    ),
    "syncing": background(
        "Se están sincronizando archivos con la nube",
        "Un programa de la nube está subiendo o bajando archivos.",
        "Mientras dura, usa el disco y la conexión.",
        "Si molesta, pausar la sincronización un rato.",
    ),
    # R01 y R03
    "cpu": Cause(
        order=10, stops=False,
        title="El procesador está saturado",
        summary="El procesador no da abasto y las tareas tienen que esperar.",
        detail="Ningún programa llega por sí solo a la mitad: es la suma de varios.",
        area="El procesador",
        severity=Severity.HIGH, severity_reason=VERY_SLOW,
        next_steps=(
            "Cerrar los programas y las pestañas que no se estén usando.",
            TASK_MANAGER,
            "Reiniciar el equipo si no mejora.",
        ),
        pending="ver si mejora al cerrar los programas que más usan.",
        confirmed_by=lambda pc: bool(pc.cpu_high and pc.having(pc.queue, "high")),
        proof="El procesador está al límite en todas las muestras y hay tareas haciendo cola.",
        metrics=cpu_share,
    ),
    # R08 y R09
    "memory": Cause(
        order=10, stops=False,
        title="Queda muy poca memoria libre",
        summary="Los programas abiertos ocupan casi toda la memoria del equipo.",
        detail="Cuando se acaba, Windows usa el disco en su lugar, que es mucho más lento.",
        area="La memoria",
        severity=Severity.HIGH, severity_reason=VERY_SLOW,
        next_steps=(
            "Cerrar los programas y las pestañas que no se estén usando.",
            "Empezar por los que más memoria usan: salen en las evidencias.",
            "Si pasa a menudo, valorar ampliar la memoria.",
        ),
        pending="ver si mejora al cerrar los programas que más memoria usan.",
        confirmed_by=lambda pc: bool(pc.memory_low and pc.having(pc.memory, "paging")),
        proof="No queda memoria y Windows está usando el disco en su lugar.",
        metrics=free_memory,
    ),
    # R13 y R14
    "disk": Cause(
        order=20, stops=False,
        title="El disco está saturado",
        summary="El disco está ocupado casi todo el tiempo y los programas esperan por él.",
        detail="En las evidencias se ve qué programas lo usan más.",
        area="El disco",
        severity=Severity.HIGH, severity_reason=VERY_SLOW,
        next_steps=(
            "Esperar a que termine si hay una copia o una descarga en marcha.",
            TASK_MANAGER,
            "Reiniciar el equipo si no para.",
        ),
        pending="ver si mejora al cerrar el programa que más disco usa.",
        confirmed_by=lambda pc: bool(pc.disk_busy and pc.having(pc.disk, "queue")),
        proof="El disco no para y hay operaciones haciendo cola.",
        metrics=disk_share,
    ),
    # R15 y R16
    "slow_disk": Cause(
        order=30, stops=False,
        title="El disco responde muy despacio",
        summary="Cada vez que un programa lee o guarda algo, el disco tarda demasiado.",
        detail="Puede ser un disco antiguo, desgastado o conectado con un cable en mal estado.",
        area="El disco",
        severity=Severity.MODERATE, severity_reason=SLOW,
        next_steps=(
            "Hacer una copia de los archivos importantes, por si acaso.",
            "Repetir el diagnóstico sin programas abiertos.",
            "Si es un disco mecánico, un SSD mejoraría mucho el equipo.",
        ),
        pending="repetir la medida con el equipo en reposo.",
        metrics=lambda pc: [impact("Moderado")],
    ),
    # R18
    "space": Cause(
        order=40, stops=False,
        title="Queda poco espacio en el disco de Windows",
        summary="Windows necesita espacio libre para actualizarse y trabajar con normalidad.",
        detail="Con menos del 10 % libre, el equipo puede ir lento y las actualizaciones fallar.",
        area="El disco de Windows",
        severity=Severity.MODERATE, severity_reason=SLOW,
        next_steps=(
            "Pasar fotos y vídeos a otro disco.",
            "Desinstalar programas que no se usen.",
            "Vaciar la papelera si ya no hace falta nada.",
        ),
        pending="ver si mejora al liberar espacio.",
        metrics=free_space,
    ),
    # R32
    "frozen": Cause(
        order=50, stops=False,
        title="Un programa se ha quedado bloqueado",
        summary="El equipo va bien, pero un programa ha dejado de responder hace poco.",
        detail="El problema es de ese programa. En las evidencias se ve cuál es y cuándo pasó.",
        area="Un programa",
        severity=Severity.LOW, severity_reason="Bajo: afecta a un programa, no al equipo.",
        next_steps=(
            "Actualizar ese programa.",
            "Si vuelve a pasar, reinstalarlo.",
        ),
        pending="ver si se vuelve a bloquear al usarlo.",
        metrics=lambda pc: [impact("Bajo")],
    ),
}
