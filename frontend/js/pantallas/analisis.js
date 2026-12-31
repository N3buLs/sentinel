/* ============================================================
   PANTALLA: ANÁLISIS EN CURSO
   ------------------------------------------------------------
   Solo dibuja los eventos que recibe: si dice que un agente ha
   terminado, es porque ha llegado ese aviso. Llegan de Python en
   la aplicación y de una demostración en el navegador (js/conexion).

   Cada evento cambia el "avance" y después se pinta la pantalla.
   ============================================================ */

/* ---------- 1. El avance: lo que se sabe del análisis ---------- */
let avance; // lo que han contado los eventos hasta ahora
let relojAnalisis; // cuenta los segundos en pantalla
let pararAnalisis = null; // cancela el análisis en marcha, si hay uno

const FASES_FINALES = 3; // las que van después de consultar

const agenteNuevo = (clave, totalConsultas) => ({
  ...AGENTES[clave],
  clave,
  estado: 'espera', // después, trabajando y terminado
  tarea: '',
  consultas: 0,
  totalConsultas,
  hechos: 0,
  registro: [], // las líneas que se ven al abrir el agente
});

/* ---------- 2. Qué cambia con cada evento ---------- */
function aplicarEvento({ type, agent, data }) {
  const agente = avance.agentes.find(({ clave }) => clave === agent);
  if (type === 'investigation.started') {
    avance.agentes = Object.entries(data.tools).map((datos) => agenteNuevo(...datos));
    crearAgentes();
  } else if (type === 'agent.started') {
    agente.estado = 'trabajando';
    agente.tarea = data.task;
    avance.fase = 1;
    if (data.reason) apuntarOtraRonda(agente, data);
  } else if (type === 'tool.finished') agente.consultas++;
  else if (type === 'tool.skipped') {
    agente.consultas++; // también es un paso resuelto
    apuntarOmitida(agente, data);
  } else if (type === 'evidence.added') {
    const { label, text, relevant } = data.fact;
    agente.hechos++;
    agente.registro.push({ clase: relevant ? 'relevante' : '', texto: `${label}: ${text}` });
  } else if (type === 'agent.finished') agente.estado = 'terminado';
  else if (type === 'investigation.phase')
    avance.fase = FASES.findIndex(({ clave }) => clave === data.phase);
}

// El Orchestrator vuelve a llamar a un agente por lo que ha encontrado otro
function apuntarOtraRonda(agente, { reason, tools }) {
  agente.totalConsultas += tools;
  agente.registro.push({ clase: 'ronda', texto: `Otra ronda: ${reason}` });
}

// La misma consulta puede omitirse varias veces por lo mismo: se dice una sola vez
function apuntarOmitida({ registro }, { label, reason }) {
  const texto = `${label}: ${reason}`;
  if (!registro.some((linea) => linea.texto === texto)) registro.push({ clase: 'omitida', texto });
}

const sumar = (dato) => avance.agentes.reduce((suma, agente) => suma + agente[dato], 0);

// Pasos hechos entre pasos totales: las consultas y las tres últimas fases
function porcentajeTotal(terminado) {
  if (terminado) return 100;
  const hechos = sumar('consultas') + Math.max(0, avance.fase - 2);
  const total = sumar('totalConsultas') + FASES_FINALES;
  // otra ronda añade trabajo, pero la barra general no retrocede
  avance.porcentaje = Math.max(avance.porcentaje, Math.round((100 * hechos) / total));
  return avance.porcentaje;
}

/* ---------- 3. Crear la pantalla ----------
   crearAnalisis hace la parte fija, una sola vez. prepararPantallaAnalisis
   la deja como nueva en cada análisis, y crearAgentes pone los agentes
   cuando el primer evento dice cuáles trabajan */
function crearAnalisis() {
  $('#analisis').innerHTML = `
    <div class="investigacion">
      <div class="tarjeta">
        <h2>Progreso del diagnóstico</h2>
        <p class="suave">Fases del análisis con agentes.</p>
        <ol class="fases" id="fases"></ol>
      </div>
      <div class="tarjeta">
        <div class="agentes-cabecera">
          <div>
            <h2>Actividad de los agentes</h2>
            <p class="suave">Ejecución en tiempo real del análisis.</p>
          </div>
          <span class="tiempo-real"><span class="luz"></span>Actividad en tiempo real</span>
        </div>
        <div id="agentes"></div>
      </div>
    </div>
    <div class="acciones">
      <p class="nota">${icono('info')}El análisis solo lee: no cambia nada.<span id="nota-agentes"></span></p>
      <button class="boton" id="cancelar">Cancelar</button>
      <button class="boton principal" id="ver-detalles"></button>
    </div>`;
}

const crearAgente = (agente, i) =>
  `<div class="agente" style="--orden:${i}">
    <button aria-expanded="false" data-plegar>
      <span class="agente-icono">${icono(agente.icono)}</span><u></u>
      <span class="agente-nombre"><b>${agente.nombre}</b><small></small></span>
      <em>0%</em>
      <span class="mini-progreso"><i></i></span>
      <canvas aria-hidden="true"></canvas>
      <span class="etiqueta"></span>
      ${icono('derecha', 'flecha')}
    </button>
    <div class="plegable"><div><ul class="registro"></ul></div></div>
  </div>`;

// Círculo de la barra negra que se va rellenando
const crearCirculo = (agente) =>
  `<span class="circulo">
    <svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="19"/><circle class="circulo-avance" cx="22" cy="22" r="19" pathLength="100"/></svg>
    ${icono(agente.icono)}${icono('visto', 'circulo-visto')}
  </span>`;

function crearAgentes() {
  $('#agentes').innerHTML = avance.agentes.map(crearAgente).join('');
  $('.circulos').innerHTML = avance.agentes.map(crearCirculo).join('');
}

function prepararPantallaAnalisis() {
  avance = { agentes: [], fase: 0, porcentaje: 0 };
  avisarMotores({ objetivo: 0, reiniciar: true });

  $('#fases').innerHTML = FASES.map(
    (fase) => `<li><span>${icono('visto')}</span>${fase.nombre}</li>`,
  ).join('');
  $('#agentes').innerHTML = '';
  cambiarBotonDetalles(false);
  // los ejemplos ya están grabados: ahí los agentes no deciden nada
  $('#nota-agentes').textContent = leeElEquipo(casoElegido)
    ? ' Cada agente decide qué comprobar según lo que encuentra.'
    : '';

  mostrarBarra(
    'analizando',
    `<div><span class="pildora">${LUZ}<span class="destacado">Análisis en curso</span></span></div>
    <p id="fase-actual"></p>
    <div class="progreso-fila">
      <div class="progreso" role="progressbar" aria-label="Progreso" aria-valuemin="0" aria-valuemax="100"><i></i></div>
      <b id="porcentaje">0%</b>
    </div>
    <div class="datos-barra">
      ${datoBarra('cronometro', 'Tiempo transcurrido', '00:00', 'tiempo')}
      ${datoBarra('capas', 'Fases', '1 de 5', 'fase-numero')}
      ${datoBarra('documento', 'Evidencias', '0', 'num-evidencias')}
    </div>`,
    `<div class="panel-agentes">
      ${icono('capas')}
      <span>Agentes activos<b id="agentes-activos"></b></span>
      <div class="circulos"></div>
    </div>`,
  );
}

/* ---------- 4. Pintar un agente ---------- */
const TEXTOS_ESTADO = {
  espera: ['reloj', 'En espera'],
  trabajando: ['cargando', 'En curso'],
  terminado: ['visto', 'Completado'],
};

function pintarAgente(agente, i) {
  const fila = $$('#agentes .agente')[i];
  const { estado, consultas, totalConsultas } = agente;
  const trabajando = estado === 'trabajando';

  // progreso: consultas terminadas u omitidas entre consultas posibles
  const porcentaje = totalConsultas ? Math.round((100 * consultas) / totalConsultas) : 0;
  fila.querySelector('em').textContent = porcentaje + '%';
  fila.querySelector('.mini-progreso i').style.width = porcentaje + '%';
  const circulo = $$('.circulo')[i];
  circulo.querySelector('.circulo-avance').style.strokeDashoffset = 100 - porcentaje;
  circulo.classList.toggle('trabajando', trabajando);
  circulo.classList.toggle('completo', estado === 'terminado');

  // la frase y la etiqueta solo se tocan cuando cambia de estado
  if (fila.dataset.estado !== estado) {
    fila.dataset.estado = estado;
    fila.classList.toggle('trabajando', trabajando);
    const [dibujo, texto] = TEXTOS_ESTADO[estado];
    const frases = {
      espera: 'Esperando turno...',
      trabajando: agente.tarea,
      terminado: 'Comprobaciones terminadas',
    };
    fila.querySelector('small').textContent = frases[estado];
    fila.querySelector('.etiqueta').innerHTML = icono(dibujo) + texto;
  }

  // añade al registro las líneas nuevas
  const registro = fila.querySelector('.registro');
  agente.registro
    .slice(registro.children.length)
    .forEach(({ clase, texto }) =>
      registro.insertAdjacentHTML('beforeend', `<li class="${clase}">${escapar(texto)}</li>`),
    );
}

/* ---------- 5. Pintar toda la pantalla ---------- */
function pintarAnalisis(terminado) {
  const { agentes, fase } = avance;
  agentes.forEach(pintarAgente);

  const porcentaje = porcentajeTotal(terminado);
  $('#porcentaje').textContent = porcentaje + '%';
  $('.progreso i').style.width = porcentaje + '%';
  $('.progreso').setAttribute('aria-valuenow', porcentaje);
  avisarMotores({ objetivo: porcentaje / 100 });

  $$('#fases li').forEach(
    (linea, i) => (linea.className = i < fase ? 'hecha' : i === fase ? 'actual' : ''),
  );
  $('#fase-actual').textContent = FASES[fase].ahora;
  $('#fase-numero').textContent = `${fase + 1} de ${FASES.length}`;
  $('#num-evidencias').textContent = sumar('hechos');
  const activos = agentes.filter(({ estado }) => estado !== 'espera').length;
  $('#agentes-activos').textContent = activos + ' / ' + agentes.length;
  if (quieto) pintarGraficas();
}

/* ---------- 6. Empezar, seguir y terminar ---------- */
function mostrarAnalisis() {
  prepararPantallaAnalisis();
  pintarAnalisis();
  const inicio = performance.now();
  relojAnalisis = setInterval(
    () => ($('#tiempo').textContent = comoReloj((performance.now() - inicio) / 1000)),
    250,
  );
  const analizar = enAplicacion ? analizarConPython : analizarEnNavegador;
  const peticion = {
    texto: $('#descripcion').value.trim() || CASOS[casoElegido].descripcion,
    tipo: CASOS[casoElegido].clave,
    pagina: leeElEquipo(casoElegido) ? $('#pagina').value : '',
    ejemplo: ejemploQueToca(casoElegido),
  };
  pararAnalisis = analizar(peticion, { alRecibir: recibirAvance, alTerminar: recibirResultado });
}

function recibirAvance(evento) {
  // Python también cancela por su cuenta, por ejemplo si se empieza otro análisis
  if (['investigation.failed', 'investigation.cancelled'].includes(evento.type)) {
    irA('diagnostico');
    mostrarAviso(evento.data.motivo || 'El análisis se ha interrumpido. Vuelve a intentarlo');
    return;
  }
  aplicarEvento(evento);
  const terminado = evento.type === 'investigation.finished';
  pintarAnalisis(terminado);
  if (terminado) clearInterval(relojAnalisis);
}

function recibirResultado(investigacion) {
  // medio segundo para que se vea la barra llena
  relojAnalisis = setTimeout(() => terminarAnalisis(investigacion), 500);
}

function terminarAnalisis(investigacion) {
  analisisHechos[casoElegido] = (analisisHechos[casoElegido] || 0) + 1;
  diagnosticoAbierto = { investigacion, fecha: 'Ahora mismo' };
  diagnosticos.unshift(diagnosticoAbierto);
  guardarInvestigacion(investigacion);
  escribirDescripcion('');
  $('#pagina').value = '';
  // "replace" evita que el botón Atrás repita el análisis
  location.replace('#/resultado/' + investigacion.id);
}

// Al cambiar de pantalla: para los relojes y, si seguía en marcha, cancela el análisis
function dejarAnalisis() {
  clearInterval(relojAnalisis);
  if (pararAnalisis) pararAnalisis();
  pararAnalisis = null;
}

/* ---------- Botones ---------- */
function cambiarBotonDetalles(abiertos) {
  const boton = $('#ver-detalles');
  boton.dataset.abiertos = abiertos ? 'si' : '';
  boton.innerHTML =
    icono('ojo') + (abiertos ? 'Ocultar detalles' : 'Ver detalles') + icono('derecha');
}

function prepararAnalisis() {
  crearAnalisis();
  $('#cancelar').onclick = () => {
    irA('diagnostico');
    mostrarAviso('Diagnóstico cancelado');
  };
  $('#ver-detalles').onclick = () => {
    const abrir = !$('#ver-detalles').dataset.abiertos;
    plegar([...$$('#agentes [data-plegar]')], abrir);
    cambiarBotonDetalles(abrir);
  };
}
