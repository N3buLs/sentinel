"""Quita la barra de título de Windows y deja la página en su lugar.

Es una ventana normal: conserva la sombra, las animaciones, el cambio de tamaño y
el ajuste a los lados. Solo cambia esta ventana, no la configuración de Windows.
"""

import ctypes
from ctypes import wintypes

# --- Funciones de Windows que se usan ---

_user32 = ctypes.WinDLL("user32")
_comctl32 = ctypes.WinDLL("comctl32")

# Función nuestra a la que Windows llama con cada mensaje de la ventana.
_SubclassProc = ctypes.WINFUNCTYPE(
    ctypes.c_ssize_t, wintypes.HWND, wintypes.UINT, wintypes.WPARAM, wintypes.LPARAM,
    ctypes.c_size_t, ctypes.c_size_t,
)

# Se declaran los tipos: sin ellos, ctypes cortaría los números de 64 bits.
_comctl32.SetWindowSubclass.argtypes = [
    wintypes.HWND, _SubclassProc, ctypes.c_size_t, ctypes.c_size_t,
]
_comctl32.RemoveWindowSubclass.argtypes = [wintypes.HWND, _SubclassProc, ctypes.c_size_t]
_comctl32.DefSubclassProc.argtypes = [
    wintypes.HWND, wintypes.UINT, wintypes.WPARAM, wintypes.LPARAM,
]
_comctl32.DefSubclassProc.restype = ctypes.c_ssize_t
_user32.IsZoomed.argtypes = [wintypes.HWND]
_user32.IsIconic.argtypes = [wintypes.HWND]
_user32.GetDpiForWindow.argtypes = [wintypes.HWND]
_user32.SetWindowPos.argtypes = [
    wintypes.HWND, wintypes.HWND, ctypes.c_int, ctypes.c_int, ctypes.c_int, ctypes.c_int,
    wintypes.UINT,
]

# --- Números que Windows da a sus mensajes y medidas ---

_WM_WINDOWPOSCHANGING = 0x0046  # la ventana va a cambiar de sitio o de tamaño
_WM_WINDOWPOSCHANGED = 0x0047   # ya ha cambiado
_WM_NCDESTROY = 0x0082          # se está cerrando
_WM_NCCALCSIZE = 0x0083         # "¿qué parte de la ventana es contenido?"
_SWP_NOSIZE_NOMOVE = 0x0003     # no cambiar ni el tamaño ni el sitio
_SWP_ONLY_FRAME = 0x0037        # recalcular solo el marco
_SM_CYFRAME = 33                # grosor del borde
_SM_CXPADDEDBORDER = 92         # margen añadido al borde


class _WindowPos(ctypes.Structure):
    """Cambio de sitio o de tamaño que Windows está a punto de hacer."""

    _fields_ = [
        ("hwnd", wintypes.HWND), ("after", wintypes.HWND),
        ("x", ctypes.c_int), ("y", ctypes.c_int),
        ("width", ctypes.c_int), ("height", ctypes.c_int),
        ("flags", wintypes.UINT),
    ]


# --- Lo que se hace con cada mensaje ---

# was_normal: antes no estaba ni maximizada ni minimizada.
# restoring: está volviendo a su tamaño normal en este momento.
_state = {"was_normal": True, "restoring": False}


def _on_message(hwnd, message, wparam, lparam, subclass_id, _data):
    if message == _WM_NCCALCSIZE and wparam:
        # Windows reserva el borde y la barra de título. Se le deja hacer la cuenta
        # y después se recupera la parte de arriba para la página.
        area = ctypes.cast(lparam, ctypes.POINTER(wintypes.RECT))[0]
        top = area.top
        result = _comctl32.DefSubclassProc(hwnd, message, wparam, lparam)
        if _user32.IsZoomed(hwnd):
            # Maximizada, el borde queda fuera de la pantalla: sin esto se cortaría la página.
            dpi = _user32.GetDpiForWindow(hwnd)
            top += _user32.GetSystemMetricsForDpi(_SM_CYFRAME, dpi)
            top += _user32.GetSystemMetricsForDpi(_SM_CXPADDEDBORDER, dpi)
        area.top = top
        return result

    # Al restaurar, Windows ya pone el tamaño correcto, pero la librería de la ventana
    # lo cambia otra vez sumando la barra de título que se ha quitado. Se ignora ese
    # segundo cambio: sin esto, la ventana crecería cada vez.
    if message == _WM_WINDOWPOSCHANGED:
        is_normal = not (_user32.IsZoomed(hwnd) or _user32.IsIconic(hwnd))
        _state["restoring"] = is_normal and not _state["was_normal"]
        _state["was_normal"] = is_normal
        result = _comctl32.DefSubclassProc(hwnd, message, wparam, lparam)
        _state["restoring"] = False
        return result
    if message == _WM_WINDOWPOSCHANGING and _state["restoring"]:
        ctypes.cast(lparam, ctypes.POINTER(_WindowPos))[0].flags |= _SWP_NOSIZE_NOMOVE

    if message == _WM_NCDESTROY:
        _comctl32.RemoveWindowSubclass(hwnd, _callback, subclass_id)
    return _comctl32.DefSubclassProc(hwnd, message, wparam, lparam)


# Se guarda aquí para que Python no la borre mientras Windows la está usando.
_callback = _SubclassProc(_on_message)


def remove_title_bar(hwnd: int) -> None:
    """Quita la barra. Hay que llamarla desde el hilo que ha creado la ventana."""
    if _comctl32.SetWindowSubclass(hwnd, _callback, 1, 0):
        _user32.SetWindowPos(hwnd, None, 0, 0, 0, 0, _SWP_ONLY_FRAME)
