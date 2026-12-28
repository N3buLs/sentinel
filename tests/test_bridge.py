"""Tests del puente. Usan una ventana falsa: no se abre nada en pantalla."""

from types import SimpleNamespace

import pytest

from sentinel.bridge import Bridge


# --- Ventana falsa: apunta lo que se le pide y permite lanzar sus avisos ---

class FakeEvent:
    def __init__(self):
        self.handlers = []

    def __iadd__(self, handler):
        self.handlers.append(handler)
        return self

    def fire(self):
        for handler in self.handlers:
            handler()


class FakeWindow:
    def __init__(self):
        self.calls = []
        self.events = SimpleNamespace(maximized=FakeEvent(), restored=FakeEvent())

    def run_js(self, code):
        self.calls.append(code)

    def minimize(self):
        self.calls.append("minimize")

    def maximize(self):
        self.calls.append("maximize")

    def restore(self):
        self.calls.append("restore")

    def destroy(self):
        self.calls.append("destroy")


@pytest.fixture
def window():
    return FakeWindow()


@pytest.fixture
def bridge(window):
    bridge = Bridge()
    bridge._attach(window)
    return bridge


# --- Tests ---

def test_page_can_only_use_the_agreed_functions(bridge):
    # Seguridad: si alguien añade una función al puente, este test obliga a revisarlo.
    visible = {name for name in dir(bridge) if not name.startswith("_")}
    assert visible == {"minimize", "toggle_maximize", "close"}


def test_minimize_and_close(bridge, window):
    bridge.minimize()
    bridge.close()
    assert window.calls == ["minimize", "destroy"]


def test_maximize_button_alternates(bridge, window):
    bridge.toggle_maximize()
    window.events.maximized.fire()
    bridge.toggle_maximize()
    window.events.restored.fire()
    bridge.toggle_maximize()
    assert window.calls == [
        "maximize", "marcarMaximizada(true)",
        "restore", "marcarMaximizada(false)",
        "maximize",
    ]
