"""Tests del puente. Usan una ventana falsa: no se abre nada en pantalla."""

import json
import time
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
        self.events = SimpleNamespace(maximized=FakeEvent(), restored=FakeEvent(), closing=FakeEvent())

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
    assert visible == {
        "minimize", "toggle_maximize", "close",
        "start_investigation", "cancel_investigation", "get_events", "get_investigation",
        "get_ai_status",
    }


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


def test_events_reach_the_page_as_data(bridge, window):
    id = bridge.start_investigation("Va lento", "performance", "")["id"]
    bridge.cancel_investigation(id)
    # Se espera a que el hilo cuente que ha terminado.
    deadline = time.monotonic() + 5
    while not any("cancelled" in str(call) for call in window.calls):
        assert time.monotonic() < deadline, "no ha llegado el aviso de cancelación"
        time.sleep(0.01)

    sent = [json.loads(call.removeprefix("recibirEvento(")[:-1]) for call in window.calls]
    assert sent == bridge.get_events(id, 0)
    assert bridge.get_events(id, len(sent)) == []
    assert bridge.get_investigation(id)["status"] == "cancelled"


def test_a_bad_page_is_explained(bridge, window):
    answer = bridge.start_investigation("No tengo internet", "connectivity", "router.local")
    assert answer == {"error": "Escribe una página de internet, como www.ejemplo.com"}
    assert window.calls == []


def test_closing_the_window_cancels_the_investigation(bridge, window):
    id = bridge.start_investigation("Va lento", "performance", "")["id"]
    window.events.closing.fire()
    deadline = time.monotonic() + 5
    while not bridge.get_events(id, 0) or bridge.get_events(id, 0)[-1]["type"] != "investigation.cancelled":
        assert time.monotonic() < deadline, "la investigación sigue en marcha"
        time.sleep(0.01)
    assert not any("cancelled" in call for call in window.calls)  # ya no hay página
