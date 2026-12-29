/* ============================================================
   MEMORIA: lo que la aplicación recuerda mientras está abierta
   ------------------------------------------------------------
   Aquí están los datos que comparten varias pantallas y las
   funciones para consultarlos. Al cerrar la aplicación se
   pierden: todavía no hay base de datos.
   ============================================================ */

/* ---------- Últimos diagnósticos ----------
   investigacion: tal como la devuelve Python (get_investigation).
   El primero de la lista es el que se ve en Inicio */
const diagnosticos = [
  {
    investigacion: { ...EJEMPLOS.cpu.investigacion, description: 'El ordenador va lento' },
    fecha: 'Hoy, 10:24',
  },
];

// Tipo de problema elegido en Diagnóstico
let casoElegido = 'rendimiento';
// Diagnóstico que se enseña en la pantalla de resultado
let diagnosticoAbierto = diagnosticos[0];

/* ---------- Qué ejemplo toca ----------
   Al repetir un diagnóstico sale el siguiente ejemplo de ese tipo.
   Así se pueden ver todos los niveles de respuesta */
const analisisHechos = {}; // cuántos se han terminado de cada tipo
function ejemploQueToca(caso) {
  const { ejemplos } = CASOS[caso];
  return ejemplos[(analisisHechos[caso] || 0) % ejemplos.length];
}

/* ---------- Consultas sobre una investigación de Python ---------- */
const casoDe = ({ incident_type }) =>
  Object.values(CASOS).find(({ clave }) => clave === incident_type);

// Nivel de respuesta, de 1 a 4
const nivelDe = ({ diagnosis }) =>
  +Object.keys(NIVELES).find((numero) => NIVELES[numero].clave === diagnosis.level);

// Gravedad, de 0 a 3
const gravedadDe = ({ diagnosis }) => CLAVES_GRAVEDAD.indexOf(diagnosis.severity);

// La causa que propone el diagnóstico. Solo la hay en los niveles 1 y 2
const causaDe = ({ hypotheses, diagnosis }) =>
  hypotheses.find(({ id }) => diagnosis.hypothesis_ids.includes(id));

const duracionDe = ({ started_at, finished_at }) =>
  comoReloj((new Date(finished_at) - new Date(started_at)) / 1000);

// Las evidencias que llaman la atención van primero
const relevantesPrimero = (hechos) => [...hechos].sort((a, b) => b.relevant - a.relevant);

/* ---------- Consultas sobre una investigación guardada ---------- */
const buscarRegistro = (numero) => REGISTROS.find((registro) => registro.numero === +numero);

// Identificador del informe. Ejemplo: INF-2026-0024
const idInforme = (registro) =>
  `INF-${new Date().getFullYear()}-${String(registro.numero).padStart(4, '0')}`;

// Convierte "días que hace" en un texto: Hoy, Ayer, 21 dic
function textoDia(dias) {
  if (dias === 0) return 'Hoy';
  if (dias === 1) return 'Ayer';
  return new Date(Date.now() - dias * 864e5)
    .toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })
    .replace('.', '');
}

// Búsqueda por texto de Historial e Informes
function coincide(registro, busqueda) {
  const { titulo, resumen, impacto, hace } = registro;
  return [idInforme(registro), titulo, resumen, impacto, textoDia(hace)]
    .join(' ')
    .toLowerCase()
    .includes(busqueda.toLowerCase().trim());
}

/* ---------- Guardar una investigación recién terminada ----------
   La añade al principio de la lista, así sale en Historial y en Informes */
function guardarInvestigacion(investigacion) {
  const { facts, diagnosis } = investigacion;
  const { icono, nombre } = casoDe(investigacion);
  const sinAveria = nivelDe(investigacion) === 4;
  const ahora = new Date();

  REGISTROS.unshift({
    icono,
    real: esReal(investigacion),
    titulo: diagnosis.title,
    resumen: diagnosis.summary,
    impacto: nombre,
    numEvidencias: facts.length,
    detalle: diagnosis.detail || diagnosis.summary,
    recomendaciones: diagnosis.next_steps,
    evidencias: relevantesPrimero(facts)
      .slice(0, 3)
      .map((hecho) => ({ icono: TIPOS_EVIDENCIA[hecho.category][0], texto: hecho.text })),
    hace: 0,
    hora: dosCifras(ahora.getHours()) + ':' + dosCifras(ahora.getMinutes()),
    // sin avería tampoco hay gravedad: se enseña la más baja
    gravedad: sinAveria ? 0 : gravedadDe(investigacion),
    estado: SIN_COMPROBAR[diagnosis.coverage] ? 3 : sinAveria ? 2 : 0,
    numero: REGISTROS[0].numero + 1,
    duracion: duracionDe(investigacion),
  });

  // las dos pantallas se vuelven a crear con la investigación nueva abierta
  const { numero } = REGISTROS[0];
  Object.assign(estadoHistorial, { rehacer: true, pagina: 1, abierta: numero });
  Object.assign(estadoInformes, { rehacer: true, pagina: 1, elegido: numero });
}
