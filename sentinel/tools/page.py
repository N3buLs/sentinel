"""La página que escribe la persona: qué direcciones se aceptan.

Solo vale el nombre de una página de internet. Así no se puede usar SENTINEL para
probar equipos de la red de casa o de una empresa.
"""

import re
from typing import Annotated

from pydantic import AfterValidator

MAX_LENGTH = 253
# Partes con letras, números y guiones, separadas por puntos. La última, sin números sueltos.
NAME = re.compile(r"(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2,63}|xn--[a-z0-9-]{1,59})")
# Terminaciones que no son de internet: equipos de una red privada o de pruebas.
PRIVATE_ENDINGS = {
    "local", "localhost", "lan", "home", "internal", "intranet", "corp", "private",
    "arpa", "test", "invalid", "example", "onion",
}


class PageError(ValueError):
    """La dirección no vale. El mensaje se enseña tal cual en la pantalla."""


def check_page(name: str) -> str:
    """Comprueba un nombre ya limpio."""
    if len(name) > MAX_LENGTH or not NAME.fullmatch(name) or name.split(".")[-1] in PRIVATE_ENDINGS:
        raise PageError("Escribe una página de internet, como www.ejemplo.com")
    return name


def clean_page(text: str) -> str | None:
    """Saca el nombre de lo que se haya escrito o pegado. Sin texto devuelve None.

    "https://www.Ejemplo.com/ruta" -> "www.ejemplo.com"
    """
    text = text.strip().lower()
    if not text:
        return None
    name = re.sub(r"^https?://", "", text)
    name = re.split(r"[/?#]", name, maxsplit=1)[0]
    name = name.removesuffix(":443").removesuffix(".")
    try:
        # Con tildes o ñ, la dirección real se escribe de otra forma: xn--...
        name = name.encode("idna").decode("ascii")
    except UnicodeError:
        name = ""
    return check_page(name)


PageName = Annotated[str, AfterValidator(check_page)]
