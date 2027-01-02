# Arquitectura de SENTINEL

> [!IMPORTANT]
> **Estado: aprobada el 2026-12-25.** FASE 4 en curso. Existen la ventana, la interfaz (`frontend/`), los modelos de datos (`sentinel/domain/`), el puente con sus eventos, las herramientas reales de red (`sentinel/tools/`) y el motor con las reglas de Conectividad (`sentinel/evidence/` e `incidents/`). **Conectividad ya lee el equipo de verdad**; Rendimiento e Inicio siguen simulados y lo dicen en pantalla. En Conectividad los agentes ya deciden con reglas qué comprobar y el Orchestrator los coordina (`sentinel/agents/`). La IA local (`sentinel/ai/`) es opcional: propone una comprobación más y explica el resultado.

## 1. La idea en un dibujo

```mermaid
flowchart TD
    UI[Interfaz<br>HTML · CSS · JS] <-->|pywebview| B[Bridge]
    B --> O[Orchestrator]
    O --> SA[System Agent]
    O --> EA[Event Agent]
    O --> NA[Network Agent]
    SA & EA & NA -->|piden herramientas| R[Tool Registry<br>valida y ejecuta]
    R --> W[Windows<br>solo lectura]
    R -.->|modo demo| ESC[Escenario simulado]
    R -->|hechos| E[Evidence Engine<br>reglas, sin IA]
    E -->|hipótesis y pruebas pendientes| O
    E --> REP[Informe]
    E --> DB[(SQLite)]
    L[Ollama<br>opcional] -.->|propone| O
```

Hay **una sola frontera con Windows** (el Tool Registry) y **un solo sitio que decide cuánto vale una hipótesis** (el Evidence Engine). La IA no controla ninguno de los dos.

---

## 2. Lo que he comprobado en este PC

Pruebas de solo lectura, el 2026-12-24 y el 2026-12-25, en Windows 11 en español y sin administrador.

| Prueba | Resultado | Decisión |
| --- | --- | --- |
| `Get-Counter '\Processor(_Total)\…'` | **Falla**: en Windows en español los contadores tienen otro nombre | No se usa. En su lugar, clases CIM `Win32_PerfFormattedData_*`, que sí funcionan |
| Primera consulta de rendimiento CIM | 6,4 s la primera vez y 0,3 s después | Tiempo límite amplio y una lectura previa que se descarta |
| `Get-NetIPConfiguration` | 4 s | `Get-NetIPAddress` + `Get-NetRoute`: 0,4 s las dos |
| `Get-WinEvent` sin resultados | Devuelve un **error**, no una lista vacía | Se traduce a "sin eventos"; no es un fallo |
| Registro de Seguridad | Acceso denegado | No se usa. "Sin permiso" será un resultado normal y saldrá en Limitaciones |
| Dispositivos de red, vecinos, proxy, salud del disco, errores de disco y programas bloqueados | Se leen sin administrador. El más lento es `Get-PhysicalDisk`: 2,3 s | Entran en el catálogo de herramientas |
| Texto de los eventos | Sale en español | Las reglas usan **números** (id, nivel, código), nunca textos |
| Abrir PowerShell desde Python | 0,3 s; cuatro a la vez, 1 s. Tildes y ñ correctas | Un proceso por herramienta: simple y aislado |
| pywebview con Python 3.14 | Funciona: JavaScript llama a Python y Python envía eventos a la pantalla | Tecnología confirmada |
| Ollama | No está instalado. Gráfica de 4 GB y 16 GB de RAM | Solo modelos pequeños, y de uno en uno |

> [!WARNING]
> **Un modelo local puede falsear el diagnóstico de "equipo lento"**, porque consume justo lo que se está midiendo. Por eso el rendimiento se mide **antes** de llamar a Ollama, y los procesos de SENTINEL y de Ollama se identifican aparte.

---

## 3. Estructura de carpetas

```
sentinel/                         ← repo
├── sentinel/                     ← paquete de Python
│   ├── __main__.py               (python -m sentinel)
│   ├── app.py                    (crea la ventana)
│   ├── window_frame.py           (quita la barra de título de Windows)
│   ├── bridge.py                 (lo ÚNICO que ve JavaScript)
│   ├── runner.py                 (investiga en segundo plano)
│   ├── jobs.py                   (con datos reales o con un escenario)
│   ├── events.py                 (avisos numerados para la pantalla)
│   ├── scenarios.py              (carga las averías simuladas)
│   ├── web_demo.py               (copia los escenarios para el navegador)
│   ├── domain/                   modelos Pydantic; no depende de nada más
│   ├── tools/
│   │   ├── registry.py           permisos, validación y ejecución
│   │   ├── spec.py               la ficha de una herramienta
│   │   ├── page.py               qué páginas puede escribir la persona
│   │   ├── powershell.py         el único archivo que abre procesos
│   │   ├── replay.py             responde con datos de un escenario
│   │   ├── redaction.py          oculta datos personales
│   │   ├── catalog/              network.py · connection.py · services.py · events.py · system.py
│   │   └── scripts/*.ps1         consultas fijas y revisables
│   ├── agents/
│   │   ├── agent.py              el bucle, común a los tres, y sus límites
│   │   ├── planner.py            decide el siguiente paso con reglas
│   │   ├── ai_helper.py          la IA dentro de una investigación
│   │   └── orchestrator.py       reparte el trabajo y pide otra ronda
│   ├── evidence/                 engine.py · confidence.py
│   ├── incidents/                un módulo por tipo de avería
│   │   ├── base.py               qué es una regla y qué es una causa
│   │   ├── connectivity.py       reglas · connectivity_causes.py, sus textos
│   │   ├── connectivity_plan.py  qué se consulta, cuándo no hace falta y cuándo hay otra ronda
│   │   └── performance.py
│   ├── ai/
│   │   ├── provider.py           preguntar a una IA y comprobar lo que contesta
│   │   ├── assistant.py          entender, proponer y explicar
│   │   ├── ollama.py             hablar con Ollama, solo en este equipo
│   │   └── measure.py            prueba de modelos, se lanza a mano
│   ├── reports/                  generator.py · plantilla
│   └── storage/                  database.py
├── frontend/                     index.html · css/ · js/ · assets/ (fuentes incluidas)
├── logos/                        logotipo en SVG y PNG, e icono de la aplicación
├── scenarios/                    averías simuladas en JSON
├── tests/
├── docs/                         spec.md · architecture.md · rules.md
├── requirements.txt · README.md · .gitignore
```

---

## 4. Comunicación entre la interfaz y Python

**JavaScript llama a Python** a través de `bridge.py`, con pocas funciones:

| Función | Para qué |
| --- | --- |
| `start_investigation(description, incident, page, use_ai)` | Empieza y devuelve un id **al momento**, o por qué no vale la página escrita |
| `cancel_investigation(id)` | La detiene |
| `get_investigation(id)` / `list_investigations()` | Detalle e historial |
| `get_events(id, since)` | Recupera eventos perdidos |
| `export_report(id, format)` | Guarda el informe donde elija el usuario |
| `get_ai_status()` | Si Ollama está abierto y qué modelo se usaría |
| `get_system_status()` | Resumen del sistema de Inicio |
| `minimize()` / `toggle_maximize()` / `close()` | Botones de la ventana |

Ya funcionan los botones de la ventana, `start_investigation`, `cancel_investigation`, `get_events`, `get_investigation` y `get_ai_status`. Las demás se añaden cuando haya datos que devolver.

**Python avisa a JavaScript** con eventos numerados:

```json
{"seq": 12, "type": "tool.finished", "agent": "network", "investigation_id": "INV-0007",
 "data": {"tool": "net.resolve_dns", "status": "ok", "duration_ms": 412}}
```

Tipos: `investigation.started/phase/finished/cancelled/failed`, `agent.started/finished`, `tool.started/finished/skipped`, `evidence.added`, `hypothesis.updated`.

- La investigación corre en un hilo con su bucle `asyncio`, para que la ventana no se congele.
- `evidence.added` lleva el hecho completo. Al terminar, la página pide el resultado con `get_investigation`: **ningún texto del diagnóstico está escrito en la pantalla**.
- En un navegador no hay Python: la página se manda a sí misma los mismos eventos, solo como demostración. Sus datos (`ejemplos.js`) los crea `python -m sentinel.web_demo` a partir de `scenarios/`, y un test avisa si se quedan antiguos.
- El número `seq` permite detectar si se ha perdido un evento y pedirlo.
- **La pantalla solo dibuja eventos.** Así es imposible enseñar actividad que no ha ocurrido. El progreso es "5 de 9 comprobaciones", no un porcentaje inventado.
- **Los pasos de "Analizando tu ordenador" salen de esos eventos.** Como hay agentes que trabajan a la vez, puede haber varios pasos activos, y un paso que no hace falta se marca como omitido.
- Los textos que llegan de Python o escribe la persona pasan por `escapar()` antes de mostrarse: un nombre de proceso podría llevar código.
- Sin React ni herramientas de compilación: JavaScript normal dividido en archivos.

**La ventana es una ventana normal de Windows** a la que solo se le quita la barra de título: conserva la sombra, el cambio de tamaño y el ajuste a los lados. La página se abre como archivo, sin servidor local.

**Alternativa descartada:** un servidor local tipo FastAPI. Añade dependencias y una API que otros programas del PC podrían llamar.

---

## 5. Sistema multiagente

### Qué es un agente aquí

Un objetivo + **su** lista de herramientas + un bucle que mira lo encontrado y decide el siguiente paso. No es un mensaje en pantalla.

```mermaid
flowchart LR
    A[Objetivo] --> B[Planner: ¿qué compruebo ahora?]
    B --> C[Registry valida y ejecuta]
    C --> D[Hechos al Evidence Engine]
    D --> E{¿Queda algo útil<br>por comprobar?}
    E -->|sí| B
    E -->|no, o límite alcanzado| F[Resultado al Orchestrator]
```

**Los tres agentes usan el mismo código.** Lo que cambia es su plan (`incidents/*_plan.py`) y las herramientas que les deja usar el Registry. Un archivo por agente solo repetiría lo mismo.

Cada consulta del plan puede llevar dos preguntas: si sobra (`skip_if`) y si conviene esperar un turno a saber más (`wait_if`). Normas:

- **Omitir nunca cambia el diagnóstico.** Un test investiga miles de averías dos veces, decidiendo y consultándolo todo, y las dos respuestas tienen que ser iguales.
- **Lo que no se pudo leer no se da por sabido:** se sigue consultando.
- **La prueba de internet no se omite nunca**, porque es la que confirma que no hay conexión.
- Todo lo omitido se enseña con su motivo.

### Dos cerebros intercambiables

Esto resuelve la contradicción entre "multiagente real" y "la IA es opcional":

| | `RulePlanner` | `AiHelper` |
| --- | --- | --- |
| Necesita Ollama | No | Sí |
| Cuándo decide | Siempre, el primero | Después de las reglas, y solo si no han confirmado la causa |
| Qué decide | El siguiente paso, con las reglas de la incidencia | Una o dos comprobaciones más, **de una lista ya preparada** |
| Resultado | Siempre el mismo | Puede variar |
| Si falla | — | Se sigue solo con reglas y se anota en Limitaciones |

Así la IA puede añadir pruebas, pero nunca quitar una que hacía falta.

El resultado dice siempre cómo se ha hecho: **"Solo reglas"** o **"Reglas e IA local"**. Llamar IA a unas reglas sería justo lo que no queremos.

### Agentes

| Agente | Responsabilidad | Herramientas |
| --- | --- | --- |
| **Orchestrator** | Clasifica, planifica, reparte y pide más análisis | Ninguna: solo coordina |
| **System** | CPU, memoria, disco, procesos y servicios | `system.*`, `service.*` |
| **Event** | Eventos y patrones repetidos | `event.*` |
| **Network** | Adaptadores, IP, DNS y conexión | `net.*` |

### Cómo se hablan

No conversan entre ellos en texto libre: se pasan **objetos validados** a través del Orchestrator.

1. El Orchestrator envía `AgentTask`: objetivo, consultas posibles (por ejemplo, con el nombre del servicio) y, si es otra ronda, el motivo.
2. El agente devuelve `AgentResult`: hechos obtenidos, propuestas y lo que no pudo comprobar.
3. El motor evalúa y dice qué prueba falta para confirmar o descartar.
4. El Orchestrator puede hacer **otra ronda**. Límites: 3 rondas, 25 herramientas y 90 segundos sin contar el tiempo de la IA. Al llegar a uno no se empieza nada más, y lo que queda sin mirar sale en Limitaciones.

**Cuándo hay otra ronda.** Lo dicen las reglas de cada avería (`more_rounds` en su plan), que miran todo lo encontrado. De momento hay una:

- Sistema ve parado un servicio que explica la avería, y Eventos no ha visto su error en las últimas 24 horas → Eventos busca los errores **de ese servicio** en los últimos 7 días. Si aparece, la causa pasa de probable a confirmada.

Nunca se repite una consulta ya encargada, y los límites son los mismos para todas las rondas juntas. La pantalla enseña el motivo: "Otra ronda: el servicio del wifi está parado".

Los agentes que no dependen entre sí trabajan a la vez. La medición de rendimiento va sola, para no falsearla.

---

## 6. Modelos de datos

```python
from enum import StrEnum
from typing import Any, Literal
from pydantic import AwareDatetime, BaseModel, ConfigDict, Field


class Strict(BaseModel):
    # forbid: un campo inventado (por la IA o por error) se rechaza.
    model_config = ConfigDict(extra="forbid", frozen=True)


class ToolStatus(StrEnum):
    OK = "ok"
    EMPTY = "empty"          # se consultó y no había nada
    DENIED = "denied"        # sin permiso
    TIMEOUT = "timeout"
    FAILED = "failed"


class Source(StrEnum):
    REAL = "real"
    SIMULATED = "simulated"


class ToolRun(Strict):
    id: str
    tool: str
    agent: str
    params: dict[str, Any]
    status: ToolStatus
    source: Source
    started_at: AwareDatetime
    duration_ms: int


class FactContent(Strict):
    """Lo que dice un hecho: el dato para el programa y su texto para la persona."""
    id: str
    kind: str                # "dns.resolution", "service.state"...
    subject: str             # de qué habla: un adaptador, un servicio...
    data: dict[str, Any]
    category: Literal["metric", "process", "event", "configuration", "network"]
    label: str               # qué se ha mirado
    text: str                # qué se ha visto
    read_from: str           # dónde se ha leído
    relevant: bool = False   # se sale de lo normal


class Fact(FactContent):
    """Hecho comprobado: siempre apunta a la herramienta que lo leyó."""
    run_id: str
    observed_at: AwareDatetime   # cuándo se leyó
    occurred_at: AwareDatetime | None = None   # cuándo pasó (eventos)


class EvidenceLink(Strict):
    """Une un hecho con una hipótesis. Un enlace débil es un indicio."""
    fact_id: str
    relation: Literal["supports", "contradicts"]
    strength: Literal["weak", "medium", "strong"]
    rule_id: str             # qué regla lo decidió
    explanation: str


class HypothesisStatus(StrEnum):
    PROPOSED = "proposed"
    SUPPORTED = "supported"
    CONFIRMED = "confirmed"
    DISCARDED = "discarded"


class Hypothesis(Strict):
    id: str
    title: str
    origin: Literal["rule", "ai"]
    status: HypothesisStatus
    confidence: Literal["low", "medium", "high"]
    confidence_reason: str
    links: list[EvidenceLink] = Field(default_factory=list)


class PendingCheck(Strict):
    hypothesis_id: str
    description: str
    tool: str | None = None  # None: la tiene que hacer una persona


class Limitation(Strict):
    subject: str             # qué no se sabe
    reason: str
    run_id: str | None = None   # la consulta que falló, si fue por eso


class ResponseLevel(StrEnum):
    """Los cuatro niveles de respuesta, del más preciso al menos."""
    CONFIRMED_CAUSE = "confirmed_cause"
    PROBABLE_CAUSE = "probable_cause"
    FAULT_AREA = "fault_area"
    RULED_OUT = "ruled_out"


class Severity(StrEnum):
    LOW = "low"
    MODERATE = "moderate"
    HIGH = "high"
    CRITICAL = "critical"


class Metric(Strict):
    kind: Literal["cpu", "impact", "signal", "time"]
    name: str
    value: str


class Diagnosis(Strict):
    """Respuesta final. La escribe el motor de evidencias, nunca la IA."""
    level: ResponseLevel
    title: str
    summary: str
    next_steps: list[str] = Field(min_length=1)
    ruled_out: list[str] = Field(default_factory=list)  # hechos que demuestran lo que está bien
    coverage: Literal["full", "partial", "none"] = "full"  # cuánto se ha podido mirar
    # Niveles 1, 2 y 3
    severity: Severity | None = None
    severity_reason: str | None = None
    fault_area: str | None = None    # nivel 3: "router", "proveedor"...
    # Niveles 1 y 2
    hypothesis_ids: list[str] = Field(default_factory=list)
    detail: str | None = None
    proof: str | None = None         # nivel 1: la prueba que lo demuestra
    metrics: list[Metric] = Field(default_factory=list)
```

Una `Investigation` agrupa todo lo anterior con la descripción del usuario, el tipo de incidencia, el estado, el modo (reglas o IA), el origen (real o simulado) y su `Diagnosis`.

El nivel 1 solo se permite si alguna de sus hipótesis está en `CONFIRMED` y dice qué prueba lo demuestra. El nivel 2 tiene que decir qué falta para confirmarlo. Lo comprueba el modelo, no la pantalla.

También rechaza un hecho sin su consulta, una mezcla de datos reales y simulados, y un diagnóstico sin terminar la investigación. Las fechas llevan siempre zona horaria (`AwareDatetime`).

> [!NOTE]
> `EMPTY`, `DENIED` y `FAILED` están separados a propósito. "No hay errores" y "no pude mirar si hay errores" llevan a diagnósticos distintos.

---

## 7. Registro y ejecución segura de herramientas

```python
class DnsParams(Strict):
    name: Literal["www.microsoft.com", "www.google.com"]
    server: Literal["1.1.1.1", "8.8.8.8"] | None = None   # sin servidor: el del equipo


RESOLVE_DNS = ToolSpec(
    name="net.resolve_dns",
    label="Consulta DNS",                    # lo que verá el usuario
    script="net_resolve_dns.ps1",
    allowed_agents=frozenset({"network"}),
    timeout_s=30,
    params=DnsParams,
    row=DnsRow,                              # cómo tiene que ser cada resultado
    read=read_dns,                           # lo convierte en hechos
)
```

**Pasos de cada petición:**
1. ¿Existe la herramienta en el catálogo?
2. ¿Puede usarla este agente?
3. ¿Los parámetros cumplen su modelo?
4. ¿Queda presupuesto?
5. Se avisa a la pantalla y se ejecuta con tiempo límite.
6. Se valida la salida JSON, se ocultan datos personales y se guardan los hechos.

**Capas de seguridad:**
- Los scripts son **archivos fijos del repo**. Nadie monta comandos juntando textos.
- Python lee el script y se lo pasa entero a PowerShell. No se abre como archivo `.ps1` porque muchos Windows no lo permiten, y así no hay que tocar ese ajuste del equipo.
- Los parámetros viajan **como datos** (JSON en una variable de entorno), nunca dentro del comando.
- Un test analiza los scripts **sin ejecutarlos** y falla si aparece un comando que no esté en la lista permitida. Son consultas (`Get-*` concretos y `Resolve-DnsName`) y los de dar formato. Tampoco deja guardar archivos, leer otra clave del registro ni usar más funciones de .NET que la de las tildes y la de abrir una conexión.
- Si una consulta no sale bien, se convierte en una limitación: nunca cuenta como "está bien".
- Se ejecuta con los permisos normales del usuario. **Nunca pide administrador.**
- Si el equipo tiene PowerShell bloqueado o limitado, como en algunas empresas, no se intenta saltar: se explica.
- Solo se puede preguntar por los servicios de una lista fija.

> [!WARNING]
> **Solo lectura no significa sin tráfico.** Resolver nombres o probar una conexión envía paquetes. Los destinos son una lista corta y fija: el router, el proxy si hay uno, `1.1.1.1`, `8.8.8.8`, `www.microsoft.com` y `www.google.com`. Además, la página que escriba la persona. Se muestran antes de empezar.
>
> La página tiene que ser un nombre de internet: no valen IP, equipos de la red ni otros puertos. El registro rechaza cualquier destino que no sea de la lista o esa página, lo pida quien lo pida.

### Catálogo inicial

Ya funcionan las de red, `service.detail` y `event.service_errors`. El límite de consultas (paso 4) lo llevan los agentes, no el registro.

| Herramienta | Consulta |
| --- | --- |
| `net.adapters` | `Get-NetAdapter` |
| `net.devices` | `Win32_PnPEntity`: si Windows detecta la tarjeta de red, aunque no tenga controlador |
| `net.ip_config` | `Get-NetIPAddress` + `Get-NetRoute` + `Get-DnsClientServerAddress` |
| `net.ping_gateway` | `Win32_PingStatus`: cuatro pings a la puerta de enlace |
| `net.neighbors` | `Get-NetNeighbor`: si el router aparece en la red aunque no conteste al ping |
| `net.resolve_dns` | `Resolve-DnsName`, preguntando directamente al servidor: Windows guarda respuestas y podría contestar con el DNS caído |
| `net.test_tcp` | Conexión al puerto 443 con un límite de 8 segundos. `Test-NetConnection` tardaba 35 cuando no hay respuesta |
| `net.proxy` | Configuración de proxy del usuario, en **una clave fija** del registro, y si el proxy contesta |
| `system.os_info` | `Win32_OperatingSystem`: versión de Windows y hora del último arranque |
| `system.cpu_memory` | CIM, varias muestras |
| `system.top_processes` | CIM, varias muestras |
| `system.disk_activity` / `system.disk_space` | CIM |
| `system.disk_health` | `Get-PhysicalDisk`: tipo de disco y estado de salud |
| `service.detail` | `Win32_Service`: los seis servicios que hacen falta para tener red |
| `event.service_errors` | `Get-WinEvent`: 7000, 7001, 7009 y 7011 |
| `event.disk_errors` | `Get-WinEvent`: avisos y errores de `disk` y `Ntfs` |
| `event.app_hangs` | `Get-WinEvent`: 1002, programas que han dejado de responder |

Con estas herramientas se cubre la tanda 1 del [Catálogo de reglas](rules.md). Las de la tanda 2 se añadirán con sus reglas.

---

## 8. Motor de evidencias

Python con reglas escritas. **No usa IA**: con los mismos hechos, siempre da el mismo resultado.

1. **Normaliza** unidades, fechas y nombres.
2. **Quita duplicados**: 40 eventos iguales pasan a ser un patrón "40 veces, entre las 9:02 y las 9:40".
3. **Aplica las reglas** de la incidencia: cada una crea enlaces a favor o en contra.
4. **Relaciona en el tiempo**: que algo pase antes es un indicio, no una prueba de causa.
5. **Calcula la confianza** y **lista las pruebas pendientes**.

### Cómo elige la respuesta

1. **Reglas:** cada una da señales a favor o en contra de una causa. Una consecuencia ("no hay salida a internet") apoya una causa, pero no puede proponerla.
2. **Causa principal:** primero las que cortan la conexión y, entre ellas, la más cercana al equipo. Las siguientes quedan como "ya lo explica otra causa".
3. **Nivel:** 1 si ha superado su prueba, 2 si está respaldada y 3 si solo hay indicios o el motivo no se ve desde el equipo. Nivel 3 también si algo falla y las pruebas se contradicen.
4. **Nivel 4:** dice "todo funciona" solo si se ha visto salida a internet y un DNS que contesta: con eso, lo de antes también funciona. Si falta alguna, dice que el análisis está incompleto. Si no se ha podido leer nada, que no se ha podido revisar el equipo (`coverage`: `full`, `partial` o `none`).

Lo que no se pudo mirar, o queda raro sin explicar, sale en Limitaciones, una sola vez.

Un test prueba miles de combinaciones de fallos y comprueba lo que nunca puede pasar: decir que todo funciona sin haberlo visto, culpar al DNS sin saber si hay conexión, o cambiar de respuesta según el orden en que contestan las consultas.

Los escenarios que resuelve el motor guardan lo que habría contestado Windows y pasan por las mismas lecturas y reglas. Señal wifi y CPU siguen escritos a mano hasta que existan sus reglas.

### Confianza

| Nivel | Regla |
| --- | --- |
| Baja | Solo indicios |
| Media | Una evidencia fuerte o dos medias, sin contradicciones fuertes |
| Alta | Una fuerte y otra más, de **herramientas distintas**, sin contradicciones |
| **Confirmada** | Además, se cumple la **prueba de confirmación** de esa hipótesis |

No se muestra "87 %": parecería una probabilidad medida y no lo es. Se muestra el nivel y **las reglas que lo han decidido**.

### Ejemplo: "no tengo Internet"

| Hecho | Qué hace el motor |
| --- | --- |
| Adaptador conectado, con IP y puerta de enlace | Descarta "adaptador" y "sin IP" |
| Conexión TCP a una IP pública: funciona | Fuerte en contra de "sin salida a Internet" |
| El DNS configurado no responde | Fuerte a favor de "falla el DNS" |
| El mismo nombre, con un DNS público, se resuelve | **Prueba de confirmación** |
| → **Causa confirmada:** el servidor DNS configurado no responde | Queda pendiente: saber **por qué** no responde |

### Trampas que las reglas deben evitar

- **Ping sin respuesta ≠ router caído:** muchos lo bloquean. Es solo un indicio.
- **Servicio automático parado ≠ avería:** algunos se paran solos cuando no hacen falta. Hace falta un evento o un código de error.
- **CPU alta un instante ≠ saturación:** se exigen varias muestras.
- **Sin problemas ahora ≠ sin problemas:** se responde con lo descartado y el siguiente paso (nivel 4), nunca con una causa inventada.
- **DNS público bloqueado:** en una empresa es normal, y no demuestra nada.

---

## 9. Ollama, opcional

La IA hace tres cosas: **interpretar** la descripción, **proponer** una comprobación más y **explicar** el resultado con palabras sencillas.

| Límite | Cómo se impone |
| --- | --- |
| Responde en JSON | Se valida con Pydantic; un reintento y después reglas |
| Solo herramientas de su agente | Lo comprueba el Registry, no el prompt |
| No cambia la confianza ni confirma | Esos campos no están en su respuesta |
| Texto malicioso en un evento | Es un dato más: la IA no tiene ningún permiso que aprovechar |

- `LLMProvider` es una interfaz con dos versiones: Ollama y una falsa para los tests.
- Solo se conecta a Ollama en el propio equipo, y la dirección está escrita en el código. Los datos no salen del PC.
- Ollama también ofrece modelos en la nube. SENTINEL no los usa: solo acepta los de su lista (`MODELS`) y que estén descargados.
- La conexión no usa librerías nuevas. Tiene tiempo límite y, si se cancela, se corta al momento y Ollama deja de trabajar.
- Configuración enseña si está disponible y, si falta algo, los pasos para tenerla.
- Está apagada hasta que la persona la activa en Configuración, porque hace el análisis más largo.
- La IA **no propone causas**. Se midió con ocho escenarios y ningún modelo pequeño acertó más de cuatro.
- Solo explica las averías. Con la conexión bien, el modelo llegó a decir que no funcionaba.
- Si la explicación trae un número que no estaba en el diagnóstico, o se ha cortado a medias, no se enseña.
- **Modelo elegido midiendo: `llama3.2:3b`** (`python -m sentinel.ai.measure`). Entiende las diez descripciones de prueba y contesta en uno o dos segundos. `granite4:3b` falló seis de diez y `qwen3:4b` copiaba el texto en vez de explicarlo.
- La explicación de la IA se muestra separada y etiquetada, junto al diagnóstico de las reglas.

---

## 10. Datos, privacidad e informes

- **SQLite:** `investigations`, `tool_runs`, `facts`, `hypotheses`, `evidence_links`, `events` y `reports`. Guardar los eventos permite **volver a ver** una investigación.
- Se ocultan **antes de guardar**: usuario en las rutas, SID, MAC y números de serie. No se guardan las líneas de comandos de los procesos, porque pueden llevar contraseñas.
- Las IP internas se guardan, porque hacen falta para el diagnóstico, y se pueden ocultar al exportar.
- **Informe** en HTML y Markdown, generado por una plantilla y no por la IA. Incluye siempre Limitaciones y el origen de los datos.

---

## 11. Pruebas

| Tipo | Qué comprueba | ¿Necesita Windows u Ollama? |
| --- | --- | --- |
| Motor | Cada regla y cada trampa de arriba | No |
| Escenarios | Investigación completa → diagnóstico esperado | No |
| Seguridad | Herramienta desconocida, agente sin permiso, parámetros maliciosos y scripts permitidos | No |
| Agentes | Límites, cancelación y vuelta a reglas si la IA falla | No: IA falsa |
| Windows real | Que cada script devuelve datos con el formato esperado | Windows |
| IA | Calidad del modelo con los escenarios | Ollama; se lanza a mano |

**Escenarios:** respuestas de herramientas guardadas en JSON, con datos inventados. Pasan por los mismos agentes y el mismo motor que los reales; solo cambia quién contesta. Al menos dos por incidencia, más uno sin avería, otro con permisos denegados y otro con pruebas contradictorias.

En modo demo aparece siempre la etiqueta **Datos simulados**.

---

## 12. Riesgos

| Riesgo | Qué hacemos |
| --- | --- |
| **El proyecto es grande y no se termina** | Conectividad completa antes de empezar rendimiento. Con una sola incidencia ya se puede publicar |
| Un modelo pequeño decide mal | Las reglas funcionan solas; la IA solo propone |
| La interfaz se diseña con datos que luego no son así | Los datos simulados de la FASE 2 usan ya los modelos definitivos |
| Otro Windows responde distinto | Números en vez de textos, y test en GitHub con Windows en inglés |
| Diagnóstico equivocado con mucha seguridad | "Confirmada" exige su prueba, y siempre hay Limitaciones |
| El antivirus sospecha de los PowerShell | Scripts visibles y sin codificar, y ningún ajuste del equipo cambiado |

---

## 13. Decisiones

**Ya decididas, con el diseño visual (2026-12-24):**
- **Confianza con palabras y motivo**, sin porcentaje.
- **Menú:** Inicio, Diagnóstico, Historial, Informes y Configuración. Informes queda aparte, y no hay pantalla de Agentes: lo que hacen se ve durante el análisis.

**Aprobadas el 2026-12-25:**
1. **Tipos de problema:** se ven los cinco. Primero funcionan Conectividad y Rendimiento; Aplicaciones, Reinicios y Otro salen como "Próximamente". Los servicios que no arrancan irán más adelante, dentro de Otro.
2. **Reglas e IA juntas**, empezando por las reglas. La IA investiga y las reglas comprueban. Las reglas tienen que cubrir muchos casos: están en el [Catálogo de reglas](rules.md).
3. **Orden:** Conectividad de principio a fin antes de empezar otro diagnóstico.
4. **Tres agentes y el Orchestrator:** Sistema, Eventos y Red. Las pantallas ya están ajustadas a esto.
5. **Cuatro niveles de respuesta** en lugar de "no se ha encontrado la causa": causa confirmada, causa probable, zona del fallo, y descartado con siguiente paso.
