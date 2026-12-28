/* ============================================================
   PANTALLA: INICIO
   Medidores del equipo, buscador de problemas y último diagnóstico
   ============================================================ */

/* ---------- Medidores de CPU, RAM y disco (valores simulados) ---------- */
const MEDIDORES = [
  { icono: 'cpu', nombre: 'CPU', valor: 18 },
  { icono: 'ram', nombre: 'RAM', valor: 42 },
  { icono: 'disco', nombre: 'DISCO', valor: 36 },
];
const valorVisible = [0, 0, 0]; // lo que marca ahora cada medidor

const SEGMENTOS = Array.from({ length: 10 }, (_, i) => `<i style="--orden:${i}"></i>`).join('');
const crearMedidor = (medidor) =>
  `<div class="tarjeta">${icono(medidor.icono)}<span>${medidor.nombre}</span><b>0 %</b><div class="segmentos">${SEGMENTOS}</div></div>`;

function moverMedidor(i, valor) {
  const tarjeta = $$('#medidores .tarjeta')[i];
  const cifra = tarjeta.querySelector('b');
  const encendidos = Math.round(valor / 10); // un segmento por cada 10 %
  const desde = valorVisible[i];
  valorVisible[i] = valor;

  tarjeta.querySelectorAll('.segmentos i').forEach((segmento, k) => {
    segmento.classList.toggle('completo', k < encendidos);
    segmento.classList.toggle('ultimo', k === encendidos - 1);
  });

  if (quieto) cifra.textContent = valor + ' %';
  else
    animarNumero(
      desde,
      valor,
      800,
      (n) => (cifra.textContent = n + ' %'),
      () => valorVisible[i] === valor,
    );
}

// La CPU cambia un poco cada pocos segundos, solo si se está viendo
function moverCpu() {
  if ($('#inicio').classList.contains('activo') && !document.hidden)
    moverMedidor(0, 14 + Math.round(Math.random() * 14));
}

/* ---------- Último diagnóstico ---------- */
function crearUltimo() {
  const { investigacion, fecha } = diagnosticos[0];
  const { nombre, color } = NIVELES[nivelDe(investigacion)];
  return `<h2 class="mayusculas">Último diagnóstico</h2>
    <div class="tarjeta tarjeta-ultimo">
      ${icono(casoDe(investigacion).icono)}
      <div>
        <b>${escapar(investigacion.description)}</b>
        <p class="suave">${fecha} &nbsp;·&nbsp; Duración: ${duracionDe(investigacion)}</p>
        <span class="conclusion" style="--color:${color}">${nombre}</span>
      </div>
      <button class="boton" data-ultimo>Ver resultado ${icono('flecha-sube')}</button>
    </div>`;
}

/* ---------- Crear la pantalla ---------- */
function crearInicio() {
  $('#inicio').innerHTML = `
    <dl class="tarjeta datos-equipo">
      <div><dt>Sistema</dt><dd>Windows 11 Pro</dd></div>
      <div><dt>Equipo</dt><dd>Equipo local</dd></div>
      <div><dt>Arquitectura</dt><dd>x64</dd></div>
      <div><dt>Versión</dt><dd>23H2</dd></div>
    </dl>
    <div class="medidores" id="medidores">${MEDIDORES.map(crearMedidor).join('')}</div>
    <div class="pregunta">
      <h2>¿Qué ocurre con tu equipo?</h2>
      <p class="suave">Describe el problema y comienza una investigación.</p>
      <form id="formulario-inicio">
        <input type="text" id="problema-inicio" maxlength="300" aria-label="Describe el problema" placeholder="Ejemplo: mi ordenador va lento, no cargan las páginas web, ...">
        <button class="boton principal mayusculas">${icono('lupa')}Iniciar diagnóstico</button>
      </form>
    </div>
    <div id="ultimo"></div>`;
}

/* ---------- Entrar en la pantalla ---------- */
function mostrarInicio() {
  mostrarBarra('');
  $('#ultimo').innerHTML = crearUltimo();
  valorVisible.fill(0);
  MEDIDORES.forEach((medidor, i) => moverMedidor(i, medidor.valor));
}

/* ---------- Adivinar el tipo de problema por las palabras escritas ---------- */
const PALABRAS = [
  ['conectividad', /internet|wi-?fi|red\b|dns|web|p[aá]gina|conexi/i],
  ['reinicios', /reinicia|apaga|bloquea|pantallazo/i],
  ['aplicaciones', /se cierra|no abre|aplicaci|programa/i],
  ['rendimiento', /lent|tard|rendimiento|tirones/i],
];
const adivinarCaso = (texto) => (PALABRAS.find(([, patron]) => patron.test(texto)) || ['otro'])[0];

/* ---------- Botones y formulario ---------- */
function prepararInicio() {
  crearInicio();
  setInterval(moverCpu, 2600);

  // lo escrito aquí pasa a Diagnóstico, con el tipo de problema ya elegido si está disponible
  $('#formulario-inicio').onsubmit = (evento) => {
    evento.preventDefault();
    const texto = $('#problema-inicio').value.trim();
    if (texto) {
      const caso = adivinarCaso(texto);
      if (CASOS[caso].proximamente)
        mostrarAviso('De momento solo se puede analizar Rendimiento y Conectividad');
      else casoElegido = caso;
      escribirDescripcion(texto);
    }
    $('#problema-inicio').value = '';
    irA('diagnostico');
  };
}

alPulsar('[data-ultimo]', () => {
  diagnosticoAbierto = diagnosticos[0];
  irA('resultado/' + diagnosticoAbierto.investigacion.id);
});
