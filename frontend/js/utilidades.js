/* ============================================================
   UTILIDADES: funciones pequeñas que usan todos los archivos
   ============================================================ */

/* ---------- Buscar elementos de la página ---------- */
// $  devuelve el primer elemento que cumple el selector
// $$ devuelve todos, en una lista
const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

/* ---------- Crear trozos de HTML ---------- */
// Un icono de los que hay en iconos.js. Ejemplo: icono('lupa')
const icono = (nombre, clase = '') =>
  `<svg class="icono ${clase}" aria-hidden="true"><use href="#icono-${nombre}"/></svg>`;

// Lo que escribe la persona y lo que llega de Python pasa siempre por aquí antes
// de mostrarse: así un texto con < o > no puede convertirse en HTML
const escapar = (texto) =>
  String(texto).replace(
    /[&<>"]/g,
    (letra) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[letra],
  );

// Lista numerada de recomendaciones. "conOrden" añade el turno de entrada de cada línea
const listaNumerada = (textos, conOrden = true) =>
  `<ol>${textos
    .map((texto, i) => `<li${conOrden ? ` style="--orden:${i}"` : ''}><b>${i + 1}</b>${escapar(texto)}</li>`)
    .join('')}</ol>`;

// Punto verde que late, para indicar que algo está activo
const LUZ = '<span class="luz"></span>';

/* ---------- Horas y duraciones ---------- */
const dosCifras = (numero) => String(numero).padStart(2, '0');
const comoReloj = (segundos) =>
  dosCifras(Math.floor(segundos / 60)) + ':' + dosCifras(Math.floor(segundos % 60));

/* ---------- Responder a las pulsaciones ----------
   En vez de poner un aviso en cada botón, se escucha en toda la página y se mira
   qué se ha pulsado. Así también funcionan los botones que se crean más tarde */
function alPulsar(selector, accion) {
  document.addEventListener('click', (evento) => {
    const boton = evento.target.closest(selector);
    if (boton) accion(boton);
  });
}

/* ---------- Animaciones sí o no ----------
   sinMovimiento: Windows pide menos animaciones (ajuste de accesibilidad)
   quieto:        no hay animaciones, por Windows o por Configuración */
const sinMovimiento = matchMedia('(prefers-reduced-motion:reduce)').matches;
let quieto = sinMovimiento;

/* ---------- Números que suben poco a poco ----------
   mostrar(numero) recibe cada paso; seguir() permite pararlo a medias */
function animarNumero(desde, hasta, milisegundos, mostrar, seguir) {
  const inicio = performance.now();
  (function paso() {
    const avance = Math.min(1, (performance.now() - inicio) / milisegundos);
    mostrar(Math.round(desde + (hasta - desde) * (1 - (1 - avance) ** 3)));
    if (avance < 1 && seguir()) requestAnimationFrame(paso);
  })();
}

/* ---------- Guardar un archivo en el equipo ---------- */
function descargar(contenido, nombre) {
  const enlace = document.createElement('a');
  enlace.href = URL.createObjectURL(contenido);
  enlace.download = nombre;
  enlace.click();
  // el archivo temporal se libera cuando ya ha dado tiempo a guardarlo
  setTimeout(() => URL.revokeObjectURL(enlace.href), 4000);
}
