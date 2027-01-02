"""Conexión con Ollama, el programa que ejecuta modelos de IA en este mismo equipo.

Solo habla con este equipo y solo usa modelos descargados: Ollama también ofrece modelos
en la nube, y con ellos los datos saldrían del PC.
"""

import asyncio
import json
from typing import Any

from ..domain.base import Strict
from .provider import AiError, LLMProvider

# La dirección está escrita aquí a propósito: no se puede cambiar desde fuera.
HOST, PORT = "127.0.0.1", 11434

# Los modelos que se pueden usar, el preferido primero. Se elige midiendo (measure.py):
# frente a granite4:3b y qwen3:4b, este es el más rápido y el que mejor explica.
MODELS = ("llama3.2:3b",)

STATUS_SECONDS = 3
ANSWER_SECONDS = 120  # la primera pregunta tarda más: hay que cargar el modelo

OPTIONS = {
    "temperature": 0,     # que con lo mismo conteste lo mismo, en lo posible
    "num_ctx": 3072,      # lo que puede leer de una vez, en trozos de palabra
    "num_predict": 600,   # lo que puede escribir
}


# --- Hablar con Ollama ---

async def _call(method: str, path: str, seconds: float, body: dict[str, Any] | None = None) -> Any:
    try:
        async with asyncio.timeout(seconds):
            return _read_answer(await _exchange(method, path, body))
    except (OSError, ValueError) as error:  # TimeoutError también es un OSError
        raise AiError(f"Ollama no ha contestado bien: {error!r}") from error


async def _exchange(method: str, path: str, body: dict[str, Any] | None) -> bytes:
    """Una petición HTTP sencilla. Escrita a mano para poder cancelarla sin esperar a nadie."""
    data = b"" if body is None else json.dumps(body).encode()
    head = (
        f"{method} {path} HTTP/1.0\r\n"  # con la versión 1.0, al terminar se cuelga
        f"Host: {HOST}:{PORT}\r\n"
        "Content-Type: application/json\r\n"
        f"Content-Length: {len(data)}\r\n\r\n"
    )
    reader, writer = await asyncio.open_connection(HOST, PORT)
    try:
        writer.write(head.encode() + data)
        await writer.drain()
        return await reader.read()
    finally:
        # Si se ha cancelado a medias, al colgar Ollama también deja de trabajar.
        writer.transport.abort()


def _read_answer(answer: bytes) -> Any:
    """El JSON de la respuesta. Si no es la de un servidor que va bien, ValueError."""
    head, _, content = answer.partition(b"\r\n\r\n")
    status = head.split(b"\r\n")[0]
    if status.split()[1:2] != [b"200"]:
        raise ValueError(status.decode(errors="replace"))
    return json.loads(content)


# --- Ver si está ---

class AiStatus(Strict):
    running: bool             # si Ollama está abierto
    model: str | None = None  # el que se usaría, si hay alguno de la lista
    recommended: str = MODELS[0]  # el que hay que descargar si no hay ninguno


async def read_status() -> AiStatus:
    try:
        installed = (await _call("GET", "/api/tags", STATUS_SECONDS))["models"]
        # Los de la nube llevan la dirección del servidor donde se ejecutan.
        local = {
            item["name"] for item in installed
            if not item.get("remote_host") and not item.get("remote_model")
        }
    except (AiError, KeyError, TypeError, AttributeError):
        return AiStatus(running=False)  # no está, o en ese puerto hay otro programa
    return AiStatus(running=True, model=next((name for name in MODELS if name in local), None))


# --- Preguntar ---

class Ollama(LLMProvider):
    def __init__(self, model: str) -> None:
        if model not in MODELS:
            raise ValueError(f"el modelo {model!r} no está en la lista")
        self._model = model

    async def _reply(self, messages: list[dict[str, str]], schema: dict[str, Any]) -> str:
        answer = await _call("POST", "/api/chat", ANSWER_SECONDS, {
            "model": self._model,
            "messages": messages,
            "format": schema,   # Ollama obliga al modelo a seguir esta forma
            "think": False,     # sin razonar en voz alta: tardaría demasiado
            "stream": False,
            "keep_alive": "2m",  # después libera la memoria del equipo
            "options": OPTIONS,
        })
        try:
            return str(answer["message"]["content"])
        except (KeyError, TypeError) as error:
            raise AiError("Ollama ha contestado con otra forma") from error
