# Catálogo de reglas

> [!IMPORTANT]
> **Objetivo**
>
> Que casi nunca aparezca "no lo he encontrado". Se consigue con **muchas reglas** y con **cuatro niveles de respuesta**, nunca inventando una causa.

## 1. Cuatro niveles de respuesta

SENTINEL baja por esta escalera y se queda en el primer escalón que pueda **demostrar**.

| Nivel | Qué dice | Ejemplo |
| --- | --- | --- |
| **1. Causa confirmada** | Qué falla, con su prueba | "El servidor DNS configurado no responde. Con otro, sí funciona" |
| **2. Causa probable** | Lo más respaldado y qué falta para confirmarlo | "Probablemente la señal wifi. Para confirmarlo, prueba con cable" |
| **3. Zona del fallo** | Dónde está, aunque no se sepa el motivo exacto | "Tu PC y tu router están bien. El fallo está fuera de casa" |
| **4. Descartado y siguiente paso** | Qué se ha comprobado que está bien, qué no se pudo mirar y qué hacer | "Ahora todo funciona. Repite el diagnóstico cuando vuelva a pasar" |

> [!WARNING]
> **Lo que no se hace**
>
> Si el problema no está ocurriendo, puede no haber ninguna prueba que leer. En ese caso se responde con el nivel 4. **Es mejor que una causa falsa.**

## 2. Cómo es una regla

> **SI** estos hechos **→** apoya o descarta una causa **·** con esta fuerza **·** y se confirma con esta prueba

- **Fuerza:** débil (indicio), media o fuerte. Los niveles de confianza están en [Arquitectura](architecture.md), punto 8.
- **Tanda 1:** imprescindibles, se hacen primero. **Tanda 2:** amplían los casos.
- Los límites (85 %, 10 %...) son **valores iniciales**: se ajustarán con pruebas.

**Ya programadas:**
- **Conectividad:** toda la tanda 1, y C04, C05 y C07 de la tanda 2.
- **Rendimiento:** R01, R02, R05, R08, R09, R13 a R23, R27, R32, R34 y R36. R24 se enseña como dato: llevar muchos días encendido no demuestra nada.
- **Comunes:** X01, X02, X03, X05 y X07.

**Descartada por ahora:** C06, porque Windows no da la señal del wifi sin pedir permiso de ubicación.

---

## 3. Conectividad: "no tengo internet"

Se comprueba por capas, de dentro hacia fuera. **La primera capa que falla da la zona**, y por eso casi siempre se llega al menos al nivel 3.

```mermaid
flowchart LR
    A[Adaptador] --> B[IP] --> C[Router] --> D[Salida a internet] --> E[DNS] --> F[Página o programa]
```

| Regla | Si se observa | Apunta a | Fuerza | Cómo se confirma | Tanda |
| --- | --- | --- | --- | --- | --- |
| C01 | No hay ningún adaptador físico | Adaptador ausente o sin controlador | Fuerte | Windows tampoco lo ve como dispositivo | 1 |
| C02 | Adaptador deshabilitado | Está desactivado | Fuerte | Es el único que podría dar conexión | 1 |
| C03 | Adaptador activo, sin conexión | Cable suelto o wifi sin conectar | Fuerte | Ningún otro adaptador está conectado | 1 |
| C04 | Dispositivo de red con código de error | Fallo del controlador | Fuerte | El código es de controlador | 2 |
| C05 | Eventos de desconexión repetidos | Wifi o cable inestable | Media | Coinciden con la hora del problema | 2 |
| C06 | Señal wifi baja | Señal débil | Media | La persona prueba más cerca o con cable | 2 |
| C07 | Velocidad de enlace muy baja en cable | Cable o puerto en mal estado | Media | La persona prueba con otro cable | 2 |
| C08 | Muchos paquetes con error | Problema físico de red | Media | El número sube entre dos lecturas | 2 |
| C09 | IP que empieza por 169.254 | El router no ha dado una IP (DHCP) | Fuerte | DHCP está activado y no hay puerta de enlace | 1 |
| C10 | IP duplicada | Otro equipo usa la misma IP | Fuerte | Windows la marca como duplicada | 1 |
| C11 | IP fija de otra red que la del router | IP manual equivocada | Fuerte | La puerta de enlace no está en esa red | 1 |
| C12 | No hay puerta de enlace | Falta la salida al router | Fuerte | Ninguna ruta por defecto | 1 |
| C13 | Dos salidas a la vez (wifi, cable o VPN) | Windows usa la salida equivocada | Media | La preferida falla y la otra funciona | 2 |
| C14 | El router responde | Descarta PC y router como origen | Fuerte en contra | | 1 |
| C15 | El router no responde al ping | Router caído | **Débil** | Tampoco aparece como vecino en la red | 1 |
| C16 | Respuesta lenta (50 ms o más) o con pérdidas hasta el router | Wifi saturado o interferencias | Media | La persona prueba más cerca o con cable | 1 |
| C17 | Router bien y ninguna conexión externa funciona | Proveedor o router sin línea | Fuerte | Fallan varios destinos distintos | 1 |
| C18 | La conexión externa funciona | Descarta corte de internet | Fuerte en contra | | 1 |
| C19 | El DNS configurado no contesta | Falla el DNS | Fuerte | Con otro DNS sí se resuelve | 1 |
| C20 | El DNS contesta bien | Descarta el DNS | Fuerte en contra | | 1 |
| C21 | El DNS tarda más de 1 segundo, o a veces no contesta | Navegación lenta por el DNS | Media | Con otro DNS es rápido | 1 |
| C22 | DNS distinto en cada adaptador | DNS antiguo o de una VPN | Media | Solo falla el de uno de ellos | 2 |
| C23 | Solo falla un nombre concreto, o la página que ha escrito la persona | La página no existe, está caída o bloqueada | Media | La persona la abre desde otra conexión | 1 |
| C24 | Ese nombre está escrito en el archivo hosts | Página desviada en este PC | Fuerte | La IP de hosts no es la del DNS | 2 |
| C25 | Proxy activado y su dirección no responde | Proxy mal configurado | Fuerte | La conexión directa sí funciona | 1 |
| C26 | VPN conectada y falla la salida | La VPN corta la conexión | Media | La ruta por defecto pasa por la VPN | 2 |
| C27 | VPN desconectada, pero quedan su ruta o su DNS | Restos de la VPN | Fuerte | Ese DNS o ruta no responde | 2 |
| C28 | Conecta a internet, pero redirige a otra página | Falta iniciar sesión en el wifi (hotel, cafetería) | Fuerte | La página de prueba llega cambiada | 2 |
| C29 | Hora del PC muy equivocada | Fallan las páginas seguras | Fuerte | Diferencia de más de 5 minutos | 2 |
| C30 | Solo falla un puerto | Cortafuegos o servicio cerrado | Media | Otros puertos del mismo destino funcionan | 2 |
| C31 | Servicio de red de Windows parado | Falla ese servicio | Fuerte | Es automático y hay un evento de error | 1 |
| C32 | Solo falla IPv6 | IPv6 mal configurado | Media | Con IPv4 funciona | 2 |
| C33 | Red al límite por descargas | Conexión ocupada | Media | Se mantiene en varias lecturas | 2 |
| C34 | Las seis capas funcionan | Ahora no hay corte: nivel 4 | | | 1 |
| C35 | Todos los destinos de internet tardan más de 1 segundo | Línea lenta u ocupada | Media | La persona repite sin nadie más usando la red | 1 |

---

## 4. Rendimiento: "el PC va lento"

Se miden varias muestras. **Aunque nada supere los límites, siempre se enseña qué está consumiendo más**, que ya es una respuesta útil.

| Regla | Si se observa | Apunta a | Fuerza | Cómo se confirma | Tanda |
| --- | --- | --- | --- | --- | --- |
| R01 | CPU por encima del 85 % en todas las muestras | Procesador saturado | Fuerte | Además hay tareas en espera | 1 |
| R02 | Un proceso usa más de la mitad de la CPU | Ese programa | Fuerte | Sigue primero en todas las muestras | 1 |
| R03 | Muchos procesos del mismo programa | La suma de todos (por ejemplo, el navegador) | Media | Juntos superan el límite | 1 |
| R04 | Un núcleo al 100 % y el resto libre | Programa atascado en un solo núcleo | Media | Un proceso gasta justo un núcleo | 2 |
| R05 | Un solo pico de CPU | Pico normal | Fuerte en contra | | 1 |
| R06 | CPU por debajo de su velocidad normal con carga | Ahorro de energía o calor | Media | Se mantiene en varias muestras | 2 |
| R07 | Portátil con batería o modo ahorro | Rendimiento reducido a propósito | Media | El plan activo es de ahorro | 2 |
| R08 | Queda menos del 10 % de memoria | Falta memoria | Fuerte | Además usa mucho el disco como memoria | 1 |
| R09 | Un programa ocupa mucha memoria | Ese programa | Media | Es el primero con diferencia | 1 |
| R10 | La memoria de un programa no deja de crecer | Posible fuga de memoria | **Débil** | Hace falta medir durante minutos | 2 |
| R11 | Memoria comprometida cerca del máximo | Falta memoria y archivo de paginación | Fuerte | | 2 |
| R12 | Menos de 8 GB de memoria y uso alto | El equipo se queda corto | Media | Se repite en varios diagnósticos | 2 |
| R13 | Disco ocupado más del 90 % | Disco saturado | Fuerte | Además hay cola de espera | 1 |
| R14 | Un proceso lee o escribe mucho | Ese programa ocupa el disco | Media | Coincide con el disco saturado | 1 |
| R15 | Respuestas del disco muy lentas | Disco lento o desgastado | Media | Pasa también con poca carga | 1 |
| R16 | Windows está en un disco mecánico | Límite del propio disco | Media | Además hay respuestas lentas | 2 |
| R17 | Windows avisa de mala salud del disco | Disco en mal estado | Fuerte | Hay eventos de error de disco | 1 |
| R18 | Queda menos del 10 % de espacio en Windows | Falta de espacio | Media | Quedan menos de 10 GB | 1 |
| R19 | Eventos de error de disco | Disco o cable con fallos | Fuerte | Se repiten para el mismo disco | 1 |
| R20 | Windows Update trabajando | Actualización en curso | Media | Sus procesos son los que más consumen | 1 |
| R21 | El antivirus está analizando | Análisis en curso | Media | Su proceso es el que más consume | 1 |
| R22 | El buscador de Windows está indexando | Indexación en curso | Media | Sus procesos usan CPU o disco | 2 |
| R23 | OneDrive u otra nube sincronizando | Sincronización en curso | Media | Su proceso usa disco y red | 2 |
| R24 | Más de 7 días sin reiniciar | Reinicio pendiente | **Débil** | | 1 |
| R25 | Hay una actualización esperando reinicio | Reinicio pendiente | Media | Windows lo tiene marcado | 2 |
| R26 | Muchos programas al iniciar Windows | Inicio cargado | Media | El PC se ha encendido hace poco | 2 |
| R27 | PC encendido hace menos de 5 minutos | Todavía está arrancando | Media | El consumo baja entre muestras | 1 |
| R28 | Dos antivirus activos | Se estorban entre ellos | Media | Windows registra los dos como activos | 2 |
| R29 | Dispositivo con código de error | Controlador con problemas | Media | Es de gráfica, disco o placa | 2 |
| R30 | Gráfica al límite | Gráfica saturada | Media | Se mantiene en varias muestras | 2 |
| R31 | Muchas interrupciones de hardware | Controlador defectuoso | Media | Se mantiene en varias muestras | 2 |
| R32 | Un programa ha dejado de responder | Falla ese programa, no el PC | Media | Hay eventos de bloqueo de ese programa | 1 |
| R33 | Un proceso desconocido consume mucho | Proceso por revisar | **Débil** | Nunca se dice que es un virus | 2 |
| R34 | El consumo es de SENTINEL o de Ollama | Se aparta de la medición | Fuerte en contra | | 1 |
| R35 | PC desahogado, pero la red va mal | El problema es de **conexión** | Media | Se pasa a las reglas de Conectividad | 1 |
| R36 | Nada supera los límites | Ahora va bien: nivel 4 y lista de lo que más consume | | | 1 |

---

## 5. Reglas comunes

| Regla | Qué hace | Tanda |
| --- | --- | --- |
| X01 | "Sin permiso" o "tiempo agotado" nunca cuenta como "está bien": va a Limitaciones | 1 |
| X02 | Si dos causas empatan, se enseñan las dos y la prueba que las separa | 1 |
| X03 | Si una causa explica a otra, manda la primera: sin router, no se culpa al DNS | 1 |
| X04 | Si el problema ya pasó, se buscan eventos de la hora que indique la persona | 2 |
| X05 | Si el mismo problema sale en diagnósticos anteriores, se avisa de que se repite | 2 |
| X06 | Si el tipo elegido no encaja con los hechos, se propone el otro | 1 |
| X07 | Una consecuencia (no hay salida a internet) apoya una causa, pero nunca la propone sola | 1 |

## 6. Lo que hay que comprobar antes de programarlas

No todo lo que se necesita se ha probado en un equipo real. Antes de escribir cada regla se comprueba que Windows da el dato **sin administrador** y **sin depender del idioma**.

| Dato | Duda |
| --- | --- |
| Señal wifi (C06) | Windows puede pedir permiso de ubicación, y el texto sale en español |
| Página de prueba y hora (C28, C29) | Necesitan una conexión web a una dirección fija. Hay que añadirla a la lista de destinos |
| Reinicio pendiente (R25) | Se lee del registro: solo lectura, pero hay que limitarlo a claves concretas |
| Velocidad de CPU, gráfica e interrupciones (R06, R30, R31) | Ver si los contadores CIM dan valores fiables |

**Ya comprobados el 2026-12-25, sin administrador:** dispositivos de red (C01), vecinos de red (C15), proxy (C25), salud del disco (R17), errores de disco (R19), hora del último arranque (R24 y R27) y programas bloqueados (R32).

Si un dato no se puede leer bien, la regla **se quita o baja a indicio**. Nunca se rellena a ojo.

## 7. Cómo se sabe que cada regla funciona

- Cada regla tiene al menos **dos pruebas**: un caso en el que debe saltar y otro parecido en el que **no** debe.
- Cada diagnóstico tiene escenarios completos: con causa clara, sin avería, sin permisos y con pruebas contradictorias.
- Se mide cuántos escenarios acaban en cada nivel. **Objetivo:** que el nivel 4 solo salga cuando de verdad no hay avería.
- Cuando aparezca un caso real que no se resuelva, se apunta y se convierte en regla nueva.
