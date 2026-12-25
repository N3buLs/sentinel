# Especificación de SENTINEL

> [!NOTE]
> Requisitos de la primera versión. Aprobados el 2026-12-25.

## Objetivo

El usuario describe un problema. SENTINEL lo interpreta, elige qué agentes hacen falta, recoge información real del equipo, relaciona las evidencias, propone causas explicadas, recomienda pruebas y genera un informe. **No es un chatbot.**

## Categorías que siempre se distinguen

| Categoría | Significado |
| --- | --- |
| Hecho comprobado | Dato leído del sistema por una herramienta |
| Evidencia | Hecho que apoya o contradice una hipótesis |
| Indicio | Evidencia débil: por sí sola no basta |
| Hipótesis | Causa posible |
| Causa confirmada | Hipótesis que ha superado su prueba de confirmación |
| Prueba pendiente | Lo que falta por comprobar |

## Cuatro niveles de respuesta

SENTINEL responde con el primer nivel que pueda demostrar. Nunca inventa una causa.

| Nivel | Qué dice |
| --- | --- |
| 1. Causa confirmada | Qué falla, con su prueba |
| 2. Causa probable | Lo más respaldado y qué falta para confirmarlo |
| 3. Zona del fallo | Dónde está el fallo, aunque no se sepa el motivo exacto |
| 4. Descartado y siguiente paso | Qué está bien, qué no se pudo mirar y qué hacer ahora |

Las reglas que deciden el nivel están en el [Catálogo de reglas](rules.md).

## Alcance de la primera versión

- **Conectividad y DNS:** adaptadores, IP, puerta de enlace, DNS, resolución y conexión TCP.
- **Equipo lento:** CPU, memoria, procesos, actividad de disco y espacio.

**Más adelante, sin implementarlo ahora:** servicios que no arrancan, pantallazos azules, reinicios, bloqueos de aplicaciones, GPU y drivers.

## Reglas obligatorias

1. **Solo lectura.** No cambia configuración, servicios, registro, red, drivers ni software, y no aplica soluciones.
2. **La IA nunca escribe comandos.** Solo puede pedir herramientas del catálogo, y el backend valida los parámetros.
3. **Funciona sin IA.** La recogida y el análisis por reglas no dependen de Ollama.
4. **Sin API de pago.**
5. **Nada de actividad fingida.** Si la pantalla dice que un agente trabaja, está trabajando.
6. **Los datos simulados se identifican siempre** en la pantalla, la base de datos y el informe.
7. La interfaz dice qué información se está consultando en cada momento.

## Tecnologías

Python, Pydantic, asyncio y pytest · HTML, CSS y JavaScript con pywebview · PowerShell y CIM · SQLite · Ollama, opcional.

## Diseño visual (elegido el 2026-12-24)

Negro, blanco y lima, con letra tipo terminal y curvas de nivel animadas. Parte de cuatro pantallas que diseñé yo: Inicio, Diagnóstico, Investigación en curso y Resultados. Sustituye a las versiones azul y gris oscuro.

**Prototipo navegable, con datos simulados:** `frontend/index.html`

| Uso | Color |
| --- | --- |
| Acento: botones, selección y progreso | `#D2FB04` |
| Barra lateral y barra del escáner | `#000000` a `#0B1000` |
| Fondo / selección suave | `#FFFFFF` / `#F7FDDC` |
| Texto / secundario | `#070803` / `#3A3C45` |
| Gravedad alta | `#FFC670` |

**Letra:** JetBrains Mono, gratuita (licencia OFL) e incluida en `frontend/assets/fuentes`, para que funcione sin conexión.

**Regla del lima:** nunca se usa como texto sobre blanco, porque no se lee.

**Estado:** el prototipo tiene todas las pantallas: Inicio, Diagnóstico, Investigación en curso, Resultados, Historial, Informes y Configuración (`frontend/index.html`). Todos los datos son simulados. **Logo elegido:** La manada, un lobo principal con otros dos asomando por detrás (`logos/la-manada.svg`).

**Menú:** Inicio, Diagnóstico, Historial, Informes y Configuración. La investigación y los resultados se abren desde Diagnóstico.

**Animaciones:** se desactivan si Windows tiene quitados los efectos de animación.

### Textos que tienen que ser verdad

| Texto | Regla |
| --- | --- |
| Nivel de confianza | Baja, Media, Alta o Confirmada, **con el motivo**. Nunca un porcentaje |
| "Solo lectura" | En lugar de "Equipo protegido": SENTINEL no es un antivirus |
| "Saludable" | Resume la última investigación y dice cuándo fue. Sin ninguna, "Sin analizar" |
| Resumen del sistema | Versión de Windows, memoria, disco y procesador. Sin temperatura: Windows no la da de forma fiable |
| Tipos de avería | El diseño muestra cinco: Rendimiento, Aplicaciones, Conectividad, Reinicios y Otro. Funcionan primero Conectividad y Rendimiento; el resto sale como "Próximamente" |
| Porcentaje de cada agente | En la app real, comprobaciones terminadas entre comprobaciones totales |
| "Datos simulados" | Siempre visible en modo demo |

## Calidad

Código modular con **comentarios en español que explican cada sección**, tipos, errores bien gestionados, logs, tests, escenarios simulados reproducibles, README profesional y documentación de arquitectura.
