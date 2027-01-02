"""Puente: lo ÚNICO de Python que puede usar JavaScript.

Cada función sin guion bajo delante se puede llamar desde la página con
window.pywebview.api.nombre(). Por eso aquí solo está lo imprescindible.
"""

import asyncio
from typing import Any

import webview

from .agents import AiHelper
from .ai import Ollama, read_status
from .events import Event
from .runner import Runner
from .tools.page import PageError


class Bridge:
    """Funciones que la página puede pedir a Python."""

    def __init__(self) -> None:
        # El guion bajo evita que la página pueda llegar a estos datos.
        self._window: webview.Window | None = None
        self._maximized = False
        self._closing = False
        self._runner = Runner(self._send_event)

    def _attach(self, window: webview.Window) -> None:
        """Une el puente con su ventana y se entera de lo que le pasa."""
        self._window = window
        window.events.maximized += lambda: self._set_maximized(True)
        window.events.restored += lambda: self._set_maximized(False)
        window.events.closing += self._stop

    def _stop(self) -> None:
        # Al cerrar ya no hay página a la que avisar, y nada debe seguir en marcha.
        self._closing = True
        self._runner.cancel_all()

    def _wait_end(self) -> None:
        """Con la ventana ya cerrada, da tiempo a cerrar las consultas a medias."""
        self._runner.wait_all(seconds=3)

    def _set_maximized(self, maximized: bool) -> None:
        # Se puede maximizar sin usar el botón (arrastrando, o con Windows + flecha),
        # así que se avisa a la página para que cambie el dibujo.
        self._maximized = maximized
        self._window.run_js(f"marcarMaximizada({'true' if maximized else 'false'})")

    # --- Botones de la ventana ---

    def minimize(self) -> None:
        self._window.minimize()

    def toggle_maximize(self) -> None:
        if self._maximized:
            self._window.restore()
        else:
            self._window.maximize()

    def close(self) -> None:
        self._window.destroy()

    # --- Investigaciones ---

    def start_investigation(
        self, description: str, incident: str, page: str, use_ai: bool = False
    ) -> dict[str, str]:
        """Empieza y devuelve {"id": ...} al momento, sin esperar al resultado.

        page es la página que ha escrito la persona. Si no vale, devuelve {"error": ...}.
        use_ai: si se ha activado la IA local en Configuración. Sin Ollama, se sigue sin ella.
        """
        helper = None
        if use_ai:
            model = asyncio.run(read_status()).model
            helper = AiHelper(Ollama(model), model) if model else AiHelper(None)
        try:
            return {"id": self._runner.start(description, incident, page, helper)}
        except PageError as error:
            return {"error": str(error)}

    def cancel_investigation(self, id: str) -> None:
        self._runner.cancel(id)

    def get_events(self, id: str, since: int) -> list[dict[str, Any]]:
        """Devuelve los eventos que le faltan a la página a partir de un número."""
        return [event.model_dump(mode="json") for event in self._runner.events(id, since)]

    def get_investigation(self, id: str) -> dict[str, Any]:
        """Devuelve la investigación. El diagnóstico solo está si ha terminado."""
        return self._runner.investigation(id).model_dump(mode="json")

    # --- IA local ---

    def get_ai_status(self) -> dict[str, Any]:
        """Dice si Ollama está abierto y qué modelo usaría."""
        return asyncio.run(read_status()).model_dump()

    def _send_event(self, event: Event) -> None:
        if self._closing:
            return
        # El evento viaja como JSON: son datos, nunca código escrito a mano.
        self._window.run_js(f"recibirEvento({event.model_dump_json(ensure_ascii=True)})")
