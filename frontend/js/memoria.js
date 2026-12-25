/* ============================================================
   MEMORIA: lo que la aplicación recuerda mientras está abierta
   ------------------------------------------------------------
   Aquí están los datos que comparten varias pantallas y las
   funciones para consultarlos. En la aplicación real, este
   archivo pedirá los datos a Python.
   ============================================================ */

/* ---------- Últimos diagnósticos ----------
   El primero de la lista es el que se ve en Inicio */
const diagnosticos = [
  { caso: 'rendimiento', texto: 'El ordenador va lento', fecha: 'Hoy, 10:24' },
  { caso: 'conectividad', texto: 'No cargan las páginas web', fecha: 'Ayer, 18:40' },
  { caso: 'otro', texto: 'Hace un ruido extraño al arrancar', fecha: '22/12/2026, 21:15' },
  { caso: 'aplicaciones', texto: 'El editor se cierra solo', fecha: '20/12/2026, 09:32' },
].map((diagnostico) => ({ ...diagnostico, duracion: '00:12' }));

// Tipo de problema elegido en Diagnóstico
let casoElegido = 'rendimiento';
// Diagnóstico que se enseña en la pantalla de resultado
let diagnosticoAbierto = diagnosticos[0];

/* ---------- Consultas sobre un caso ---------- */
// Junta las comprobaciones de todos los agentes en una sola lista de evidencias
const evidenciasDe = (caso) =>
  CASOS[caso].agentes.flatMap((agente) =>
    agente.comprobaciones.map((comprobacion) => ({ ...comprobacion, agente: agente.nombre })),
  );

// Las evidencias que llaman la atención van primero
const relevantesPrimero = (evidencias) =>
  [...evidencias].sort((a, b) => (b.relevante ? 1 : 0) - (a.relevante ? 1 : 0));

const conclusionDe = (caso) => CONCLUSIONES[CASOS[caso].resultado.respaldo] || SIN_CONCLUSION;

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
function guardarInvestigacion(caso, duracion) {
  const { icono, nombre, resultado } = CASOS[caso];
  const evidencias = evidenciasDe(caso);
  const ahora = new Date();
  const dosCifras = (numero) => String(numero).padStart(2, '0');

  REGISTROS.unshift({
    icono,
    titulo: resultado.titulo,
    resumen: resultado.resumen,
    impacto: nombre,
    numEvidencias: evidencias.length,
    detalle: resultado.detalle || resultado.resumen,
    recomendaciones: resultado.recomendaciones,
    evidencias: relevantesPrimero(evidencias)
      .slice(0, 3)
      .map((evidencia) => ({
        icono: TIPOS_EVIDENCIA[evidencia.tipo][0],
        texto: evidencia.resultado,
      })),
    hace: 0,
    hora: dosCifras(ahora.getHours()) + ':' + dosCifras(ahora.getMinutes()),
    gravedad: resultado.sinCausa ? 0 : resultado.gravedad,
    // sin causa: no concluyente. Gravedad crítica: con hallazgos. Lo demás: completado
    estado: resultado.sinCausa ? 2 : resultado.gravedad > 2 ? 1 : 0,
    numero: REGISTROS[0].numero + 1,
    duracion,
  });

  // las dos pantallas se vuelven a crear con la investigación nueva abierta
  const { numero } = REGISTROS[0];
  Object.assign(estadoHistorial, { rehacer: true, pagina: 1, abierta: numero });
  Object.assign(estadoInformes, { rehacer: true, pagina: 1, elegido: numero });
}
