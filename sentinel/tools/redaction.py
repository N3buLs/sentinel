"""Oculta datos personales antes de que nadie los guarde o los enseñe.

Las IP internas no se ocultan porque hacen falta para el diagnóstico.
"""

import re
from typing import Any

# Cada patrón, con lo que se pone en su lugar.
PATTERNS = (
    # Carpeta de usuario: C:\Users\nombre
    (re.compile(r"([A-Za-z]:[\\/]Users[\\/])[^\\/:*?\"<>|\r\n]+", re.IGNORECASE), r"\1[usuario]"),
    # SID: el número con el que Windows identifica a cada usuario
    (re.compile(r"\bS-1-\d+(?:-\d+)+\b", re.IGNORECASE), "[sid]"),
    # MAC: el número de fábrica de una tarjeta de red
    (re.compile(r"(?<![0-9A-F:-])[0-9A-F]{2}([:-])(?:[0-9A-F]{2}\1){4}[0-9A-F]{2}(?![0-9A-F:-])",
                re.IGNORECASE), "[mac]"),
)


def redact(value: Any) -> Any:
    """Devuelve el mismo dato sin información personal, también dentro de listas y objetos."""
    if isinstance(value, str):
        for pattern, replacement in PATTERNS:
            value = pattern.sub(replacement, value)
        return value
    if isinstance(value, list):
        return [redact(item) for item in value]
    if isinstance(value, dict):
        return {key: redact(item) for key, item in value.items()}
    return value
