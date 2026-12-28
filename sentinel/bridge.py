"""Puente: lo ÚNICO de Python que puede usar JavaScript.

Cada función sin guion bajo delante se puede llamar desde la página con
window.pywebview.api.nombre(). Por eso aquí solo está lo imprescindible.
"""

import webview


class Bridge:
    """Funciones que la página puede pedir a Python."""

    def __init__(self) -> None:
        # El guion bajo evita que la página pueda llegar a estos datos.
        self._window: webview.Window | None = None
        self._maximized = False

    def _attach(self, window: webview.Window) -> None:
        """Une el puente con su ventana y se entera de cuándo cambia de tamaño."""
        self._window = window
        window.events.maximized += lambda: self._set_maximized(True)
        window.events.restored += lambda: self._set_maximized(False)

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
