/* ============================================================
   NAVEGACIÓN: menú lateral y cambio de pantalla
   ------------------------------------------------------------
   La pantalla se elige con la dirección: index.html#/historial.
   Así funcionan los botones Atrás y Adelante del navegador.
   ============================================================ */

/* ---------- Qué función enseña cada pantalla ---------- */
const PANTALLAS = {
  inicio: mostrarInicio,
  diagnostico: mostrarDiagnostico,
  analisis: mostrarAnalisis,
  resultado: mostrarResultado, // #/resultado/dns
  historial: () => mostrarHistorial(),
  informes: () => mostrarInformes(),
  config: () => mostrarConfiguracion(),
};
const CON_CIFRAS = ['historial', 'informes', 'config'];

/* ---------- Menú ---------- */
function crearMenu() {
  $('nav').insertAdjacentHTML(
    'beforeend',
    MENU.map(
      ([pantalla, dibujo, nombre]) =>
        `<button data-ir="${pantalla}" aria-label="${nombre}">${icono(dibujo)}<span>${nombre}</span></button>`,
    ).join(''),
  );
}

function marcarEnMenu(pantalla) {
  // el análisis y el resultado forman parte de Diagnóstico
  const marcada = ['analisis', 'resultado'].includes(pantalla) ? 'diagnostico' : pantalla;
  $$('nav button').forEach((boton, i) => {
    if (boton.dataset.ir === marcada) {
      boton.setAttribute('aria-current', 'page');
      $('#marca-menu').style.setProperty('--posicion', i);
    } else boton.removeAttribute('aria-current');
  });
}

/* ---------- Ir a una pantalla ---------- */
function irA(ruta) {
  if (location.hash === '#/' + ruta) mostrarPantalla();
  else location.hash = '/' + ruta;
}
alPulsar('[data-ir]', (boton) => irA(boton.dataset.ir));

/* ---------- Enseñar la pantalla que dice la dirección ---------- */
let primeraVez = true;
let pantallaActual = '';
function mostrarPantalla() {
  dejarAnalisis(); // si había un análisis en marcha, se cancela

  let [pantalla, dato] = location.hash.replace(/^#\/?/, '').split('/');
  if (!PANTALLAS[pantalla]) pantalla = primeraVez ? ajustes.pantallaInicial : 'inicio';

  // cabecera
  const [titulo, subtitulo] = CABECERAS[pantalla];
  $('#titulo').textContent = titulo;
  $('#subtitulo').textContent = subtitulo;
  document.title = 'SENTINEL · ' + (pantalla === 'inicio' ? 'Inicio' : titulo.toLowerCase());
  $('#icono-cabecera').hidden = pantalla !== 'historial';
  $('header').classList.toggle('con-cifras', CON_CIFRAS.includes(pantalla));

  // contenido
  pantallaActual = pantalla;
  PANTALLAS[pantalla](dato);
  ponerSello(pantalla);
  $$('.pantalla').forEach((seccion) => seccion.classList.toggle('activo', seccion.id === pantalla));
  marcarEnMenu(pantalla);
  $('#zona-scroll').scrollTop = 0;

  // el título recibe el foco para que un lector de pantalla lo anuncie
  if (!primeraVez) $('#titulo').focus({ preventScroll: true });
  primeraVez = false;
  if (quieto) setTimeout(pintarGraficas, 40);
}
addEventListener('hashchange', mostrarPantalla);
