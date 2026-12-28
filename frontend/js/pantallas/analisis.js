/* ============================================================
   PANTALLA: ANÁLISIS EN CURSO
   ------------------------------------------------------------
   Es una simulación: primero se calcula a qué segundo termina
   cada comprobación (planificar) y luego se pinta la pantalla
   según el tiempo que ha pasado (pintarAnalisis).
   En la aplicación real, los avances llegarán desde Python.
   ============================================================ */

/* ---------- 1. Plan: cuándo empieza y termina cada comprobación ---------- */
const SEGUNDOS_PREPARAR = 1.1; // lo que tarda la primera fase
const SEGUNDOS_COMPROBACION = 0.8; // duración media de cada comprobación
const SEGUNDOS_FASE = 1.3; // cada una de las tres últimas fases

function planificar(ejemplo) {
  let finComprobaciones = 0;
  const agentes = EJEMPLOS[ejemplo].agentes.map((agente, i) => {
    // cada agente empieza un poco después que el anterior
    const inicio = SEGUNDOS_PREPARAR + i * 0.3;
    let momento = inicio;
    const comprobaciones = agente.comprobaciones.map((comprobacion, j) => {
      // no todas duran igual, para que parezca real
      momento += SEGUNDOS_COMPROBACION * (1.15 + ((i * 3 + j * 5) % 4) * 0.3);
      return { ...comprobacion, momento };
    });
    finComprobaciones = Math.max(finComprobaciones, momento);
    return { ...agente, comprobaciones, inicio, fin: momento };
  });
  return { ejemplo, agentes, finComprobaciones, total: finComprobaciones + SEGUNDOS_FASE * 3 };
}

/* ---------- 2. Crear la pantalla ----------
   crearAnalisis hace la parte fija, una sola vez. prepararPantallaAnalisis
   pone las fases y los agentes cada vez que empieza un análisis */
let plan;
let ultimoCambio; // sirve para no repintar cuando nada ha cambiado
let relojAnalisis;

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
      <p class="nota">${icono('info')}El análisis se ejecuta en paralelo y solo lee: no cambia nada.</p>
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

function prepararPantallaAnalisis() {
  plan = planificar(ejemploQueToca(casoElegido));
  ultimoCambio = '';
  avisarMotores({ objetivo: 0, reiniciar: true });

  $('#fases').innerHTML = FASES.map(
    (fase) => `<li><span>${icono('visto')}</span>${fase.nombre}</li>`,
  ).join('');
  $('#agentes').innerHTML = plan.agentes.map(crearAgente).join('');
  cambiarBotonDetalles(false);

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
      <span>Agentes activos<b id="agentes-activos">0 / ${plan.agentes.length}</b></span>
      <div class="circulos">${plan.agentes.map(crearCirculo).join('')}</div>
    </div>`,
  );
}

/* ---------- 3. Pintar un agente en un momento dado ----------
   Devuelve cuántas comprobaciones ha terminado */
function pintarAgente(agente, i, segundos) {
  const fila = $$('#agentes .agente')[i];
  const hechas = agente.comprobaciones.filter((c) => c.momento <= segundos).length;
  const terminado = hechas === agente.comprobaciones.length;
  const trabajando = segundos >= agente.inicio && !terminado;

  // porcentaje: cambia continuamente
  const parte = (segundos - agente.inicio) / (agente.fin - agente.inicio);
  const porcentaje = Math.round(100 * Math.max(0, Math.min(1, parte)));
  fila.querySelector('em').textContent = porcentaje + '%';
  fila.querySelector('.mini-progreso i').style.width = porcentaje + '%';
  const circulo = $$('.circulo')[i];
  circulo.querySelector('.circulo-avance').style.strokeDashoffset = 100 - porcentaje;
  circulo.className = 'circulo' + (terminado ? ' completo' : trabajando ? ' trabajando' : '');

  // lo demás solo se toca cuando cambia de situación
  const situacion = hechas + '|' + trabajando;
  if (fila.dataset.situacion === situacion) return hechas;
  fila.dataset.situacion = situacion;
  fila.classList.toggle('trabajando', trabajando);
  const [frase, dibujo, texto] = terminado
    ? ['Comprobaciones terminadas', 'visto', 'Completado']
    : trabajando
      ? [agente.tarea, 'cargando', 'En curso']
      : ['Esperando turno...', 'reloj', 'En espera'];
  fila.querySelector('small').textContent = frase;
  fila.querySelector('.etiqueta').innerHTML = icono(dibujo) + texto;

  // añade al registro las comprobaciones nuevas
  const registro = fila.querySelector('.registro');
  while (registro.children.length < hechas) {
    const { que, resultado, relevante } = agente.comprobaciones[registro.children.length];
    registro.insertAdjacentHTML(
      'beforeend',
      `<li class="${relevante ? 'relevante' : ''}">${que}: ${resultado}</li>`,
    );
  }
  return hechas;
}

/* ---------- 4. Pintar toda la pantalla en un momento dado ---------- */
function faseEn(segundos) {
  if (segundos < SEGUNDOS_PREPARAR) return 0;
  if (segundos < plan.finComprobaciones) return 1;
  return Math.min(4, 2 + Math.floor((segundos - plan.finComprobaciones) / SEGUNDOS_FASE));
}

const comoReloj = (segundos) => '00:' + String(Math.floor(segundos)).padStart(2, '0');

function pintarAnalisis(segundos) {
  let evidencias = 0;
  plan.agentes.forEach((agente, i) => (evidencias += pintarAgente(agente, i, segundos)));
  const activos = plan.agentes.filter((agente) => segundos >= agente.inicio).length;

  const porcentaje = Math.round(100 * Math.min(1, segundos / plan.total));
  $('#tiempo').textContent = comoReloj(segundos);
  $('#porcentaje').textContent = porcentaje + '%';
  $('.progreso i').style.width = porcentaje + '%';
  $('.progreso').setAttribute('aria-valuenow', porcentaje);
  avisarMotores({ objetivo: porcentaje / 100 });

  const fase = faseEn(segundos);
  const cambio = [fase, evidencias, activos].join('|');
  if (cambio === ultimoCambio) return;
  ultimoCambio = cambio;
  $$('#fases li').forEach(
    (linea, i) => (linea.className = i < fase ? 'hecha' : i === fase ? 'actual' : ''),
  );
  $('#fase-actual').textContent = FASES[fase].ahora;
  $('#fase-numero').textContent = `${fase + 1} de ${FASES.length}`;
  $('#num-evidencias').textContent = evidencias;
  $('#agentes-activos').textContent = activos + ' / ' + plan.agentes.length;
}

/* ---------- 5. Hacer avanzar el análisis hasta el final ---------- */
function empezarAnalisis() {
  const inicio = performance.now();
  relojAnalisis = setInterval(() => {
    const segundos = (performance.now() - inicio) / 1000;
    pintarAnalisis(Math.min(segundos, plan.total));
    if (quieto) pintarGraficas();
    if (segundos >= plan.total + 0.4) terminarAnalisis();
  }, 80);
}

function terminarAnalisis() {
  clearInterval(relojAnalisis);
  const { ejemplo } = plan;
  const duracion = comoReloj(plan.total);
  analisisHechos[casoElegido] = (analisisHechos[casoElegido] || 0) + 1;
  diagnosticoAbierto = {
    ejemplo,
    texto: $('#descripcion').value.trim() || CASOS[casoElegido].descripcion,
    fecha: 'Ahora mismo',
    duracion,
  };
  diagnosticos.unshift(diagnosticoAbierto);
  guardarInvestigacion(ejemplo, duracion);
  escribirDescripcion('');
  // "replace" evita que el botón Atrás repita el análisis
  location.replace('#/resultado/' + ejemplo);
}

/* ---------- Entrar en la pantalla ----------
   Con un número (#/analisis/6) se queda parada en ese segundo: útil para probar */
function mostrarAnalisis(segundo) {
  prepararPantallaAnalisis();
  if (segundo) return pintarAnalisis(+segundo);
  pintarAnalisis(0);
  empezarAnalisis();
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
