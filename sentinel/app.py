"""Crea la ventana de SENTINEL y carga la interfaz."""

import ctypes
import os
from pathlib import Path

import webview

from .bridge import Bridge
from .window_frame import remove_title_bar

# --- Rutas ---

ROOT = Path(__file__).resolve().parent.parent
PAGE = ROOT / "frontend" / "index.html"
ICON = ROOT / "logos" / "sentinel.ico"
# Aquí guarda la ventana los ajustes de la pantalla Configuración.
USER_DATA = Path(os.environ["LOCALAPPDATA"]) / "SENTINEL" / "webview"

# --- Ventana ---

# Tamaño al abrir. En una pantalla más pequeña, se reduce.
WIDTH, HEIGHT = 1360, 860


def fit_to_screen(form) -> None:
    """Centra la ventana y evita que sea más grande que la pantalla."""
    from System.Windows.Forms import Screen  # existe cuando pywebview ya ha arrancado

    area = Screen.FromControl(form).WorkingArea  # la pantalla sin la barra de tareas
    width = min(form.Width, int(area.Width * 0.94))
    height = min(form.Height, int(area.Height * 0.94))
    form.SetBounds(
        area.X + (area.Width - width) // 2,
        area.Y + (area.Height - height) // 2,
        width,
        height,
    )


def create_window(bridge: Bridge) -> webview.Window:
    """Prepara la ventana. Se abre al llamar a webview.start()."""
    # La página se abre como archivo (file://). Así no hace falta un servidor local
    # al que podrían conectarse otros programas del equipo.
    window = webview.create_window(
        "SENTINEL",
        PAGE.as_uri(),
        js_api=bridge,
        width=WIDTH,
        height=HEIGHT,
        min_size=(900, 620),
        text_select=True,
    )
    bridge._attach(window)

    def prepare_native_window() -> None:
        # Se ejecuta con la ventana ya creada, justo antes de enseñarla.
        form = window.native
        remove_title_bar(form.Handle.ToInt64())
        fit_to_screen(form)

        def enable_dragging(control, result) -> None:
            # Permite mover la ventana desde las zonas marcadas en el CSS con app-region.
            # Solo vale para páginas que se abran después, por eso se vuelve a pedir la página.
            if result.IsSuccess:
                control.CoreWebView2.Settings.IsNonClientRegionSupportEnabled = True
                control.CoreWebView2.Navigate(PAGE.as_uri())

        form.webview.CoreWebView2InitializationCompleted += enable_dragging

    window.events.before_show += prepare_native_window
    return window


# --- Arranque ---

def main() -> None:
    # Con nombre propio, la barra de tareas enseña SENTINEL y no el icono de Python.
    ctypes.windll.shell32.SetCurrentProcessExplicitAppUserModelID("SENTINEL")

    # Permite exportar informes: siempre pregunta dónde guardarlos.
    webview.settings["ALLOW_DOWNLOADS"] = True

    bridge = Bridge()
    create_window(bridge)
    # private_mode=False: recuerda los ajustes al cerrar y volver a abrir.
    webview.start(private_mode=False, storage_path=str(USER_DATA), icon=str(ICON))
    bridge._wait_end()
