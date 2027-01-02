"""Las causas de Conectividad: cuándo se confirma cada una y qué se le dice a la persona.

Van en orden, del equipo hacia fuera. Si fallan varias cosas, manda la primera.
"""

from ..domain import Limitation, Metric, Severity
from .base import Cause

NO_INTERNET = "Alto: no hay conexión a internet."
ONLY_SLOW = "Moderado: la conexión va lenta, pero no está cortada."

CHECK_OTHERS = "Comprobar si les ocurre lo mismo a otros equipos de la casa."
RESTART_ROUTER = "Reiniciar el router y esperar unos minutos."
CALL_PROVIDER = "Si continúa, avisar al proveedor de internet."


# --- Cifras destacadas ---

def show_time(ms: float) -> str:
    return f"{round(ms)} ms" if ms < 1000 else f"{ms / 1000:.1f} s".replace(".", ",")


def impact(value: str) -> Metric:
    return Metric(kind="impact", name="Impacto en el equipo", value=value)


def slowest(name: str, facts: list, value: str) -> list[Metric]:
    """El peor tiempo de unos hechos, junto al impacto."""
    worst = max(fact.data["latency_ms"] for fact in facts)
    return [Metric(kind="time", name=name, value=show_time(worst)), impact(value)]


def high_impact(net) -> list[Metric]:
    return [impact("Alto")]


# --- Causas ---

CAUSES = {
    # C31
    "service": Cause(
        order=0,
        stops=True,
        title="Un servicio de red de Windows no funciona",
        summary="Windows necesita ese servicio para conectarse y no está en marcha.",
        detail="El servicio debería estar funcionando siempre. En las evidencias se ve cuál es.",
        area="Windows, en tu equipo",
        severity=Severity.HIGH,
        severity_reason=NO_INTERNET,
        next_steps=(
            "Reiniciar el equipo: Windows volverá a arrancar el servicio.",
            "Si continúa, buscar actualizaciones de Windows.",
        ),
        pending="ver si vuelve la conexión al reiniciar el equipo.",
        confirmed_by=lambda net: bool(net.service_errors),
        proof="Windows ha apuntado el error del servicio.",
        unknown=Limitation(
            subject="El motivo del fallo", reason="No se sabe por qué se ha parado el servicio."
        ),
        metrics=high_impact,
    ),
    # C01
    "no_adapter": Cause(
        order=10,
        stops=True,
        title="El equipo no tiene ninguna tarjeta de red que funcione",
        summary="Sin tarjeta de red el equipo no se puede conectar, ni por cable ni por Wi-Fi.",
        detail="Windows no ofrece ninguna tarjeta de red. Puede faltar su controlador.",
        area="La tarjeta de red de tu equipo",
        severity=Severity.HIGH,
        severity_reason=NO_INTERNET,
        next_steps=(
            "Reiniciar el equipo y repetir el diagnóstico.",
            "Instalar el controlador de red desde la web del fabricante.",
            "Si continúa, llevar el equipo a revisar.",
        ),
        pending="mirar en el Administrador de dispositivos si aparece la tarjeta.",
        confirmed_by=lambda net: net.exit_fails and bool(
            net.of("net.no_device")
            or any(fact.data["problem"] for fact in net.of("net.device"))
        ),
        proof="Windows tampoco la detecta bien como dispositivo.",
        unknown=Limitation(
            subject="Si está averiada",
            reason="No se puede saber si falla la tarjeta o solo su controlador.",
        ),
        metrics=high_impact,
    ),
    # C02 y C03 tienen el mismo orden: si se dan las dos, se enseñan las dos
    "disabled": Cause(
        order=20,
        stops=True,
        title="El adaptador de red está desactivado",
        summary="El equipo tiene tarjeta de red, pero está apagada en Windows.",
        detail="El adaptador está desactivado y no hay ningún otro conectado.",
        area="La configuración de tu equipo",
        severity=Severity.HIGH,
        severity_reason=NO_INTERNET,
        next_steps=(
            "Activarlo en Configuración > Red e Internet > Configuración de red avanzada.",
        ),
        pending="activar el adaptador y ver si vuelve la conexión.",
        confirmed_by=lambda net: net.exit_fails and not net.adapters_in("disconnected"),
        proof="es el único adaptador que podía dar conexión.",
        unknown=Limitation(
            subject="Quién lo ha desactivado",
            reason="Windows no lo indica: puede ser una persona o un programa.",
        ),
        metrics=high_impact,
    ),
    # C04
    "driver": Cause(
        order=15,
        stops=True,
        title="Falla el controlador de la tarjeta de red",
        summary="Windows ve la tarjeta, pero no consigue usar su controlador.",
        detail="El controlador es el programa que permite a Windows usar la tarjeta. Puede "
               "estropearse después de una actualización.",
        area="La tarjeta de red de tu equipo",
        severity=Severity.HIGH,
        severity_reason=NO_INTERNET,
        next_steps=(
            "Reiniciar el equipo.",
            "Buscar actualizaciones de Windows desde otra conexión, por ejemplo la del móvil.",
            "Instalar el controlador desde la web del fabricante del equipo.",
        ),
        pending="ver si vuelve la conexión al reinstalar el controlador.",
        metrics=high_impact,
    ),
    # C03
    "disconnected": Cause(
        order=20,
        stops=True,
        title="El equipo no está conectado a ninguna red",
        summary="La tarjeta de red funciona, pero no hay cable ni Wi-Fi conectado.",
        detail="Ningún adaptador está conectado: el cable está suelto o el Wi-Fi, sin conectar.",
        area="La conexión entre tu equipo y el router",
        severity=Severity.HIGH,
        severity_reason=NO_INTERNET,
        next_steps=(
            "Conectarse al Wi-Fi desde la barra de tareas.",
            "Si usas cable, comprobar que está bien metido en los dos lados.",
            "Mirar que el modo avión esté apagado.",
        ),
        pending="conectar el Wi-Fi o el cable y repetir el diagnóstico.",
        confirmed_by=lambda net: net.exit_fails and not net.adapters_in("disabled"),
        proof="no hay ningún otro adaptador conectado.",
        metrics=high_impact,
    ),
    # C10
    "duplicate": Cause(
        order=30,
        stops=True,
        title="Otro equipo usa la misma dirección IP",
        summary="Dos equipos de tu red tienen la misma dirección y se estorban.",
        detail="Windows ha visto que la dirección IP de este equipo ya la tiene otro.",
        area="Las direcciones de tu red",
        severity=Severity.HIGH,
        severity_reason=NO_INTERNET,
        next_steps=(
            "Desconectar y volver a conectar el equipo para que pida otra dirección.",
            RESTART_ROUTER,
            "Si la dirección se puso a mano, cambiarla o dejarla en automático.",
        ),
        pending="desconectar y volver a conectar el equipo.",
        confirmed_by=lambda net: net.exit_fails,
        proof="Windows marca la dirección como repetida y no hay conexión.",
        unknown=Limitation(
            subject="El otro equipo", reason="No se sabe cuál es el que usa la misma dirección."
        ),
        metrics=high_impact,
    ),
    # C09
    "no_dhcp": Cause(
        order=31,
        stops=True,
        title="El router no ha dado una dirección IP",
        summary="El equipo está conectado, pero sin dirección no puede hablar con el router.",
        detail="Windows se ha puesto una dirección provisional porque nadie le ha dado una.",
        area="El reparto de direcciones del router",
        severity=Severity.HIGH,
        severity_reason=NO_INTERNET,
        next_steps=(
            "Desconectar y volver a conectar el Wi-Fi o el cable.",
            RESTART_ROUTER,
            CHECK_OTHERS,
        ),
        pending="volver a conectar el equipo y ver si recibe una dirección.",
        confirmed_by=lambda net: (
            net.exit_fails
            and all(fact.data["dhcp"] for fact in net.addresses)
            and not any(fact.data["gateways"] for fact in net.gateways)
        ),
        proof="el equipo la pide en automático y tampoco ha recibido la del router.",
        unknown=Limitation(
            subject="El motivo del fallo", reason="No se sabe por qué el router no la ha dado."
        ),
        metrics=high_impact,
    ),
    # C11
    "wrong_ip": Cause(
        order=32,
        stops=True,
        title="La dirección IP puesta a mano no es de esta red",
        summary="El equipo tiene una dirección fija que no encaja con la del router.",
        detail="La dirección del equipo y la del router son de redes distintas, así que no se ven.",
        area="La configuración de tu equipo",
        severity=Severity.HIGH,
        severity_reason=NO_INTERNET,
        next_steps=(
            "Poner la dirección IP en automático en Configuración > Red e Internet.",
            "Si tiene que ser fija, pedir los datos a quien lleve la red.",
        ),
        pending="poner la dirección en automático y repetir el diagnóstico.",
        confirmed_by=lambda net: net.exit_fails,
        proof="el router queda fuera de la red del equipo y no hay conexión.",
        metrics=high_impact,
    ),
    # C12
    "no_gateway": Cause(
        order=33,
        stops=True,
        title="Falta la dirección del router",
        summary="El equipo tiene dirección, pero no sabe por dónde salir a internet.",
        detail="No hay ninguna puerta de enlace configurada, que es la dirección del router.",
        area="La configuración de tu equipo",
        severity=Severity.HIGH,
        severity_reason=NO_INTERNET,
        next_steps=(
            "Poner la dirección IP en automático en Configuración > Red e Internet.",
            "Desconectar y volver a conectar el equipo.",
            RESTART_ROUTER,
        ),
        pending="poner la dirección en automático y repetir el diagnóstico.",
        confirmed_by=lambda net: net.exit_fails,
        proof="Windows no tiene ningún camino para salir y no hay conexión.",
        metrics=high_impact,
    ),
    # C15
    "router": Cause(
        order=40,
        stops=True,
        title="El router no responde",
        summary="El equipo no consigue hablar con el router, que es la salida a internet.",
        detail="El router no contesta y tampoco aparece en la red.",
        area="El router, o la conexión hasta él",
        severity=Severity.HIGH,
        severity_reason=NO_INTERNET,
        next_steps=("Mirar si el router está encendido.", RESTART_ROUTER, CHECK_OTHERS),
        pending="ver si otro equipo de la casa llega al router.",
        confirmed_by=lambda net: net.exit_fails and any(
            fact.data["seen"] == "no" for fact in net.neighbors
        ),
        proof="el router tampoco aparece en la red.",
        unknown=Limitation(
            subject="El motivo del fallo",
            reason="No se sabe si está apagado, bloqueado o demasiado lejos.",
        ),
        metrics=high_impact,
    ),
    # C05
    "unstable_wifi": Cause(
        order=40,
        stops=False,
        title="El wifi se corta a menudo",
        summary="El equipo se ha desconectado del wifi varias veces en las últimas horas.",
        detail="Cada corte deja sin conexión unos segundos, aunque después vuelva sola. "
               "No se cuentan los cortes al suspender el equipo.",
        area="El Wi-Fi",
        severity=Severity.MODERATE,
        severity_reason="Moderado: la conexión va y viene.",
        next_steps=(
            "Acercar el equipo al router y ver si deja de cortarse.",
            "Probar con cable para comparar.",
            "Reiniciar el router y esperar unos minutos.",
        ),
        pending="ver si se sigue cortando más cerca del router o con cable.",
        unknown=Limitation(
            subject="El motivo de los cortes",
            reason="Puede ser la distancia, el router o la tarjeta: desde el equipo no se ve.",
        ),
        metrics=lambda net: [impact("Moderado")],
    ),
    # C07
    "cable": Cause(
        order=42,
        stops=False,
        title="El cable de red va muy lento",
        summary="El cable está conectado a una velocidad mucho menor de lo normal.",
        detail="Suele pasar con un cable dañado o un puerto en mal estado.",
        area="El cable hasta el router",
        severity=Severity.MODERATE,
        severity_reason=ONLY_SLOW,
        next_steps=(
            "Sacar el cable y volver a meterlo en los dos lados.",
            "Probar con otro cable.",
            "Probar en otro puerto del router.",
        ),
        pending="ver si la velocidad sube con otro cable.",
        metrics=lambda net: [impact("Moderado")],
    ),
    # C16
    "slow_router": Cause(
        order=41,
        stops=False,
        title="La conexión con el router es lenta o tiene cortes",
        summary="El equipo llega al router, pero despacio o perdiendo respuestas por el camino.",
        detail="El router está en casa y tendría que contestar casi al momento. Suele ser el "
               "Wi-Fi: mucha distancia, interferencias o demasiados equipos.",
        area="El Wi-Fi o el cable hasta el router",
        severity=Severity.MODERATE,
        severity_reason=ONLY_SLOW,
        next_steps=(
            "Acercar el equipo al router y repetir el diagnóstico.",
            "Probar con cable para comparar.",
            "Parar descargas y vídeos en otros equipos.",
        ),
        pending="ver si mejora más cerca del router o con cable.",
        unknown=Limitation(
            subject="El motivo de la lentitud",
            reason="No se sabe si es por la distancia, las paredes u otras redes.",
        ),
        metrics=lambda net: slowest(
            "Respuesta del router", [f for f in net.pings if f.data["replied"]], "Medio"
        ),
    ),
    # C17
    "no_line": Cause(
        order=50,
        stops=True,
        only_area=True,
        title="El fallo está fuera de tu equipo",
        summary="Tu equipo llega hasta el router, pero desde ahí no hay salida a internet.",
        detail="El router contesta y fallan todos los destinos de internet.",
        area="Router o proveedor de internet",
        severity=Severity.HIGH,
        severity_reason=NO_INTERNET,
        next_steps=(
            "Mirar si el router tiene encendida la luz de internet.",
            RESTART_ROUTER,
            CALL_PROVIDER,
        ),
        pending="mirar si el router tiene encendida la luz de internet.",
        unknown=Limitation(
            subject="El punto exacto del fallo",
            reason="Desde el equipo no se puede saber si falla la línea o el router.",
        ),
    ),
    # C35
    "slow_line": Cause(
        order=51,
        stops=False,
        title="La salida a internet va muy lenta",
        summary="Hay conexión, pero los destinos de internet tardan demasiado en contestar.",
        detail="Los destinos de internet contestan, pero mucho más tarde de lo normal.",
        area="La línea de internet",
        severity=Severity.MODERATE,
        severity_reason=ONLY_SLOW,
        next_steps=(
            "Parar descargas, vídeos y copias en la nube, y repetir el diagnóstico.",
            RESTART_ROUTER,
            CALL_PROVIDER,
        ),
        pending="repetirlo sin nadie más usando la conexión.",
        unknown=Limitation(
            subject="El motivo de la lentitud",
            reason="No se sabe si es la línea o alguien que la está ocupando.",
        ),
        metrics=lambda net: slowest("Respuesta de internet", net.exit_works, "Medio"),
    ),
    # C19
    "dns": Cause(
        order=60,
        stops=True,
        title="El servidor DNS no responde",
        summary="Hay conexión, pero el equipo no puede encontrar las páginas web.",
        detail="La salida a internet funciona. El DNS configurado no encuentra las páginas.",
        area="El servidor DNS",
        severity=Severity.HIGH,
        severity_reason="Alto: impide navegar, aunque el resto del equipo funciona.",
        next_steps=(CHECK_OTHERS, "Si es así, reiniciar el router.", CALL_PROVIDER),
        pending="probar con otro servidor DNS.",
        confirmed_by=lambda net: bool(net.exit_works and net.other_dns_works),
        proof="con otro servidor DNS, las páginas sí se encuentran.",
        unknown=Limitation(
            subject="El motivo del fallo",
            reason="No se sabe por qué el servidor DNS no responde.",
        ),
        metrics=lambda net: slowest("Espera del DNS", net.own_dns_fails, "Alto"),
    ),
    # C21
    "slow_dns": Cause(
        order=61,
        stops=False,
        title="El servidor DNS va lento",
        summary="Las páginas tardan en empezar a cargar, aunque la conexión funciona.",
        detail="El DNS configurado tarda demasiado en decir dónde está cada página.",
        area="El servidor DNS",
        severity=Severity.MODERATE,
        severity_reason=ONLY_SLOW,
        next_steps=("Reiniciar el router.", CHECK_OTHERS, CALL_PROVIDER),
        pending="comparar con otro servidor DNS.",
        confirmed_by=lambda net: any(not fact.data["slow"] for fact in net.other_dns_works),
        proof="otro servidor DNS contesta mucho antes.",
        unknown=Limitation(
            subject="El motivo de la lentitud", reason="No se sabe por qué el servidor DNS tarda."
        ),
        metrics=lambda net: slowest("Espera del DNS", net.own_dns, "Medio"),
    ),
    # C25
    "proxy": Cause(
        order=70,
        stops=True,
        title="El proxy configurado no responde",
        summary="El equipo intenta salir a internet a través de un proxy que no contesta.",
        detail="Hay un proxy activado en Windows. Los programas que lo usan se quedan sin conexión.",
        area="La configuración de tu equipo",
        severity=Severity.HIGH,
        severity_reason="Alto: impide navegar a los programas que usan el proxy.",
        next_steps=(
            "Si no usas proxy, desactivarlo en Configuración > Red e Internet > Proxy.",
            "Si es de tu empresa, avisar a quien lleve la red.",
        ),
        pending="desactivar el proxy y ver si vuelve la conexión.",
        confirmed_by=lambda net: bool(net.exit_works),
        proof="sin pasar por el proxy sí hay conexión.",
        unknown=Limitation(
            subject="Quién lo ha activado",
            reason="Windows no lo indica: puede ser una persona, un programa o tu empresa.",
        ),
        metrics=high_impact,
    ),
    # C23
    "page": Cause(
        order=80,
        stops=False,
        title="Solo falla una página",
        summary="La conexión funciona. El problema es de una página concreta.",
        detail="Otras páginas funcionan. Esta no existe, está caída o tu red no deja entrar.",
        area="Esa página",
        severity=Severity.LOW,
        severity_reason="Bajo: el resto de páginas funciona.",
        unknown=Limitation(
            subject="El motivo del fallo",
            reason="Desde el equipo no se puede saber si la página está caída o bloqueada.",
        ),
        next_steps=(
            "Revisar que la dirección esté bien escrita.",
            "Probar la página más tarde o desde otro equipo.",
        ),
        pending="abrir la página desde otra conexión, como la del móvil.",
        metrics=lambda net: [impact("Bajo")],
    ),
}
