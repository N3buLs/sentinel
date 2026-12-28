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
  { ejemplo: 'cpu', texto: 'El ordenador va lento', fecha: 'Hoy, 10:24', duracion: '00:12' },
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

/* ---------- Consultas sobre un ejemplo ---------- */
// Junta las comprobaciones de todos los agentes en una sola lista de evidencias
const evidenciasDe = (ejemplo) =>
  EJEMPLOS[ejemplo].agentes.flatMap((agente) =>
    agente.comprobaciones.map((comprobacion) => ({ ...comprobacion, agente: agente.nombre })),
  );

// Las evidencias que llaman la atención van primero
const relevantesPrimero = (evidencias) =>
  [...evidencias].sort((a, b) => (b.relevante ? 1 : 0) - (a.relevante ? 1 : 0));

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
function guardarInvestigacion(ejemplo, duracion) {
  const { caso, resultado } = EJEMPLOS[ejemplo];
  const { icono, nombre } = CASOS[caso];
  const evidencias = evidenciasDe(ejemplo);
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
    // en el nivel 4 no hay avería, así que tampoco gravedad
    gravedad: resultado.gravedad || 0,
    estado: resultado.nivel === 4 ? 2 : 0,
    numero: REGISTROS[0].numero + 1,
    duracion,
  });

  // las dos pantallas se vuelven a crear con la investigación nueva abierta
  const { numero } = REGISTROS[0];
  Object.assign(estadoHistorial, { rehacer: true, pagina: 1, abierta: numero });
  Object.assign(estadoInformes, { rehacer: true, pagina: 1, elegido: numero });
}
