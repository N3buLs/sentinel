"""Las piezas con las que se describe un tipo de avería.

Una REGLA mira los hechos y da señales a favor o en contra de una CAUSA.
El motor (sentinel/evidence) junta las señales y decide; aquí no se decide nada.
"""

from abc import ABC, abstractmethod
from collections.abc import Callable, Iterable
from dataclasses import dataclass, field
from typing import Any, Literal

from ..domain import Fact, Limitation, Metric, Severity


# --- Lo que hay que consultar ---

@dataclass(frozen=True)
class Request:
    """Una consulta: la herramienta y sus datos."""

    tool: str
    params: dict[str, Any] = field(default_factory=dict)


# --- Lo que se sabe ---

class View(ABC):
    """Los hechos de una investigación, preparados para que las reglas pregunten."""

    def __init__(self, facts: list[Fact]) -> None:
        self.facts = facts

    def of(self, kind: str) -> list[Fact]:
        return [fact for fact in self.facts if fact.kind == kind]

    @abstractmethod
    def is_good(self, fact: Fact) -> bool:
        """Si el hecho demuestra que algo funciona."""

    @abstractmethod
    def all_works(self) -> bool:
        """Si se ha comprobado que todo funciona. Lo que no se pudo mirar no cuenta."""

    @abstractmethod
    def broken_area(self) -> str | None:
        """La primera parte que falla, para cuando no se conoce la causa."""


# --- El plan: lo que se encarga a cada agente ---

@dataclass(frozen=True)
class Step:
    """Una consulta posible. El agente decide si la hace cuando le toca."""

    request: Request
    # El motivo para no hacerla, según lo que ya se sabe. None si hay que hacerla.
    skip_if: Callable[[Any], str | None] = lambda view: None
    # Si conviene dejarla para el turno siguiente, cuando se sepa más.
    wait_if: Callable[[Any], bool] = lambda view: False


@dataclass(frozen=True)
class AgentTask:
    """Un encargo a un agente, por turnos. Las consultas de un turno se hacen a la vez."""

    agent: str
    goal: str  # lo que dice la pantalla mientras trabaja
    turns: tuple[tuple[Step, ...], ...]
    reason: str | None = None  # por qué se le vuelve a llamar. Vacío en la primera ronda

    @property
    def requests(self) -> list[Request]:
        return [step.request for turn in self.turns for step in turn]


@dataclass(frozen=True)
class Option:
    """Una comprobación más que puede proponer la IA. La elige, pero no puede cambiarla."""

    agent: str
    request: Request
    text: str  # para qué sirve


@dataclass(frozen=True)
class Plan:
    """Qué se encarga al empezar y qué más se pide según lo que se va encontrando."""

    first: Callable[[str | None], list[AgentTask]]  # recibe la página de la persona
    more: Callable[[Any], list[AgentTask]]          # recibe todo lo encontrado
    options: dict[str, Option] = field(default_factory=dict)


# --- Señales y reglas ---

@dataclass(frozen=True)
class Signal:
    """Lo que dice una regla de una causa, y el hecho en el que se apoya."""

    cause: str
    fact: Fact
    strength: Literal["weak", "medium", "strong"]
    explanation: str
    relation: Literal["supports", "contradicts"] = "supports"
    # Una consecuencia encaja con la causa, pero no la propone: hace falta otra señal.
    consequence: bool = False


@dataclass(frozen=True)
class Rule:
    id: str  # el del catálogo de reglas: "C19"
    check: Callable[[Any], Iterable[Signal]]


# --- Causas ---

@dataclass(frozen=True)
class Cause:
    """Una avería posible: cuándo se da por confirmada y qué se le dice a la persona."""

    # Cuando hay varias, manda la de menor orden: es la que explica a las demás.
    # Dos con el mismo orden no se explican entre sí: si empatan, se enseñan las dos.
    order: int
    stops: bool            # True: corta la conexión. False: solo la hace ir lenta

    title: str
    summary: str
    detail: str
    area: str              # dónde está, por si no se puede asegurar la causa
    severity: Severity
    severity_reason: str
    next_steps: tuple[str, ...]
    pending: str           # lo que falta por comprobar mientras no esté confirmada
    unknown: Limitation | None = None   # lo que no se puede saber ni aunque se confirme

    # La prueba de confirmación. Sin ella, la causa nunca pasa de probable.
    confirmed_by: Callable[[Any], bool] | None = None
    proof: str | None = None

    only_area: bool = False   # se sabe dónde está el fallo, pero nunca el motivo
    metrics: Callable[[Any], list[Metric]] = lambda view: []


@dataclass(frozen=True)
class Incident:
    """Todo lo que hace falta para diagnosticar un tipo de avería."""

    view: Callable[[list[Fact]], View]
    rules: tuple[Rule, ...]
    causes: dict[str, Cause]

    # Lo que se dice cuando todo funciona (nivel 4)
    works_title: str
    works_summary: str
    works_steps: tuple[str, ...]
    works_unknown: tuple[Limitation, ...]
