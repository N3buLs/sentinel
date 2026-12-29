"""El único archivo de SENTINEL que abre procesos.

Solo ejecuta los scripts de scripts/, que son fijos. Los parámetros viajan como
datos en una variable de entorno: nunca forman parte del comando.
"""

import asyncio
import json
import os
import subprocess
from pathlib import Path
from typing import Any

SCRIPTS = Path(__file__).parent / "scripts"

# Con la ruta completa no se puede colar otro programa que se llame igual.
POWERSHELL = (
    Path(os.environ.get("SystemRoot", r"C:\Windows"))
    / "System32" / "WindowsPowerShell" / "v1.0" / "powershell.exe"
)
OPTIONS = ("-NoLogo", "-NoProfile", "-NonInteractive", "-Command")

# Con estos códigos avisa el script de lo que ha pasado.
DENIED_CODE = 5    # Windows no le ha dado permiso
BLOCKED_CODE = 6   # el equipo solo deja usar PowerShell a medias, como en algunas empresas

# Lo que rodea a cada script: tildes correctas, salida en JSON y un código si falla.
# El motivo se mira por su categoría, que no cambia con el idioma de Windows.
WRAPPER = """
if ($ExecutionContext.SessionState.LanguageMode -ne 'FullLanguage') { exit %d }
$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
$params = $env:SENTINEL_PARAMS | ConvertFrom-Json
try {
$rows = @(
%s
)
ConvertTo-Json -InputObject $rows -Depth 4 -Compress
} catch {
if ($_.CategoryInfo.Category -eq 'PermissionDenied') { exit %d }
exit 1
}
"""


# --- Lo que puede salir mal ---

class ScriptError(Exception):
    """El script ha fallado o su respuesta no se entiende."""


class ScriptDenied(ScriptError):
    """Windows no ha dado permiso."""


class PowerShellBlocked(ScriptDenied):
    """El equipo no deja usar PowerShell. No se intenta saltar: se dice."""


# --- Ejecutar un script ---

def build_command(script: str) -> str:
    """El comando completo de un script del repositorio."""
    # Se pasa el texto, y no el archivo, porque muchos Windows no dejan abrir archivos
    # .ps1. Así funciona en cualquiera sin tocar sus ajustes.
    text = (SCRIPTS / script).read_text(encoding="utf-8")
    return WRAPPER % (BLOCKED_CODE, text, DENIED_CODE)


async def run_script(script: str, params: dict[str, Any], timeout_s: float) -> list[Any]:
    """Ejecuta un script y devuelve su lista de resultados.

    Si tarda más de timeout_s lanza TimeoutError. Pase lo que pase, el proceso se cierra.
    """
    env = os.environ | {"SENTINEL_PARAMS": json.dumps(params)}
    # Si SENTINEL se abre desde PowerShell 7, esta variable apunta a módulos que no valen aquí.
    env.pop("PSMODULEPATH", None)

    command = build_command(script)
    try:
        process = await asyncio.create_subprocess_exec(
            POWERSHELL, *OPTIONS, command,
            stdin=subprocess.DEVNULL,
            stdout=subprocess.PIPE,
            stderr=subprocess.DEVNULL,
            env=env,
            creationflags=subprocess.CREATE_NO_WINDOW,
        )
    except OSError as error:
        raise PowerShellBlocked("no se ha podido abrir PowerShell") from error
    try:
        async with asyncio.timeout(timeout_s):
            output, _ = await process.communicate()
    finally:
        # Por tiempo agotado o porque la persona ha cancelado.
        if process.returncode is None:
            process.kill()
            await process.wait()

    if process.returncode == BLOCKED_CODE:
        raise PowerShellBlocked(script)
    if process.returncode == DENIED_CODE:
        raise ScriptDenied(script)
    if process.returncode != 0:
        raise ScriptError(f"{script} ha terminado con el código {process.returncode}")
    try:
        rows = json.loads(output)
    except ValueError as error:
        raise ScriptError(f"{script} no ha devuelto JSON") from error
    if not isinstance(rows, list):
        raise ScriptError(f"{script} no ha devuelto una lista")
    return rows
