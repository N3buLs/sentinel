"""Tests de la IA local sin Ollama: contesta una IA falsa o un servidor de prueba."""

import asyncio
import json
import socket
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import pytest

from sentinel.ai import MODELS, AiError, LLMProvider, Ollama, ollama, read_status
from sentinel.bridge import Bridge
from sentinel.domain.base import Strict


class Reply(Strict):
    answer: str


GOOD = '{"answer": "sí"}'


# --- Una IA falsa: contesta lo que se le diga, en orden ---

class FakeAI(LLMProvider):
    def __init__(self, *replies):
        self.replies = list(replies)
        self.received = []

    async def _reply(self, messages, schema):
        self.received.append(list(messages))
        return self.replies.pop(0)


def ask(ai):
    return asyncio.run(ai.ask("Instrucciones", "Pregunta", Reply))


def test_a_good_answer_is_checked_and_returned():
    ai = FakeAI(GOOD)
    assert ask(ai) == Reply(answer="sí")
    assert [message["role"] for message in ai.received[0]] == ["system", "user"]


@pytest.mark.parametrize("bad", [
    "", "hola", '{"answer": 3}', '{"otra": "cosa"}',
    '{"answer": "sí", "confidence": "high"}',  # un campo que nadie le ha pedido
])
def test_a_bad_answer_has_one_more_chance(bad):
    ai = FakeAI(bad, GOOD)
    assert ask(ai).answer == "sí"
    assert ai.received[1][2] == {"role": "assistant", "content": bad}


def test_two_bad_answers_are_enough():
    ai = FakeAI("hola", "hola", GOOD)
    with pytest.raises(AiError, match="formato"):
        ask(ai)
    assert ai.replies == [GOOD]  # no se le pregunta una tercera vez


# --- Un Ollama de prueba, en un puerto libre de este equipo ---

class FakeOllama:
    def __init__(self):
        self.status, self.body, self.wait = 200, {}, 0
        self.asked = []
        fake = self

        class Handler(BaseHTTPRequestHandler):
            def answer(self):
                size = int(self.headers.get("Content-Length") or 0)
                fake.asked.append((self.path, json.loads(self.rfile.read(size) or "null")))
                time.sleep(fake.wait)
                data = fake.body if isinstance(fake.body, bytes) else json.dumps(fake.body).encode()
                try:
                    self.send_response(fake.status)
                    self.send_header("Content-Length", str(len(data)))
                    self.end_headers()
                    self.wfile.write(data)
                except OSError:
                    pass  # quien preguntaba ya ha colgado

            do_GET = do_POST = answer

            def log_message(self, *_):
                pass

        self.server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        self.port = self.server.server_port
        threading.Thread(target=self.server.serve_forever, args=(0.01,), daemon=True).start()


@pytest.fixture
def server(monkeypatch):
    fake = FakeOllama()
    monkeypatch.setattr(ollama, "PORT", fake.port)
    yield fake
    fake.server.shutdown()
    fake.server.server_close()


def installed(*names, **extra):
    return {"models": [{"name": name} | extra for name in names]}


def test_ollama_is_only_searched_in_this_computer():
    assert ollama.HOST == "127.0.0.1"


def test_the_question_reaches_ollama(server):
    server.body = {"message": {"role": "assistant", "content": GOOD}}
    assert ask(Ollama(MODELS[0])).answer == "sí"
    (path, sent), = server.asked
    assert path == "/api/chat"
    assert sent["model"] == MODELS[0] and sent["stream"] is False
    assert sent["format"] == Reply.model_json_schema()


@pytest.mark.parametrize("status, body", [
    (404, {"error": "model not found"}),
    (500, {}),
    (200, b"esto no es JSON"),
    (200, {"message": {}}),
    (200, []),
])
def test_a_bad_server_is_an_ai_error(server, status, body):
    server.status, server.body = status, body
    with pytest.raises(AiError):
        ask(Ollama(MODELS[0]))


def test_a_slow_model_does_not_block(server, monkeypatch):
    monkeypatch.setattr(ollama, "ANSWER_SECONDS", 0.1)
    server.wait = 1
    started = time.monotonic()
    with pytest.raises(AiError):
        ask(Ollama(MODELS[0]))
    assert time.monotonic() - started < 0.8


def test_a_question_can_be_cancelled(server):
    server.wait = 1

    async def cancel():
        task = asyncio.create_task(Ollama(MODELS[0]).ask("", "", Reply))
        while not server.asked:
            await asyncio.sleep(0.01)
        task.cancel()
        with pytest.raises(asyncio.CancelledError):
            await task

    started = time.monotonic()
    asyncio.run(cancel())
    assert time.monotonic() - started < 0.8


def test_only_known_models_are_used():
    with pytest.raises(ValueError):
        Ollama("otro-modelo:cloud")


# --- El estado que se ve en Configuración ---

@pytest.mark.parametrize("body, model", [
    (installed(), None),
    (installed("otro:7b"), None),
    (installed("otro:7b", *reversed(MODELS)), MODELS[0]),             # el preferido
    (installed(MODELS[0], remote_host="https://ollama.com"), None),   # se ejecuta en la nube
])
def test_status_with_ollama_open(server, body, model):
    server.body = body
    assert Bridge().get_ai_status() == {
        "running": True, "model": model, "recommended": MODELS[0],
    }


@pytest.mark.parametrize("body", [b"hola", [], {}, {"models": None}, {"models": ["raro"]}])
def test_another_program_in_that_port_is_not_ollama(server, body):
    server.body = body
    assert asyncio.run(read_status()).running is False


def test_status_without_ollama(monkeypatch):
    with socket.socket() as free:  # un puerto en el que no contesta nadie
        free.bind(("127.0.0.1", 0))
        monkeypatch.setattr(ollama, "PORT", free.getsockname()[1])
    monkeypatch.setattr(ollama, "STATUS_SECONDS", 0.3)
    assert Bridge().get_ai_status() == {
        "running": False, "model": None, "recommended": MODELS[0],
    }
