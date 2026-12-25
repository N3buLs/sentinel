/* ============================================================
   PLEGABLES: botones que abren y cierran lo que tienen debajo
   ------------------------------------------------------------
   El botón lleva "data-plegar" y el CSS hace el resto: cuando
   aria-expanded es "true", el siguiente .plegable se abre.
   ============================================================ */

/* ---------- Mover sin volver a dibujar ----------
   Al abrir un bloque, todo lo que hay debajo se desplaza. Si no se hace nada,
   el navegador vuelve a dibujarlo en cada fotograma, y en un monitor grande da
   tirones. Con la clase "en-movimiento" cada parte se dibuja una vez y después
   solo se mueve. Se quita al terminar, para no gastar memoria.

   Hay que llamarla justo antes de abrir o cerrar, con los .plegable que cambian */
const MS_PLEGAR = 480; // algo más de lo que dura la animación
// en las pantallas de dos columnas, también cambia de alto lo de al lado
const SE_ESTIRAN = '.informe-fila, .informes-tabla .pie-lista, .informe-detalle > *, .fases li';
let enMovimiento = new Set();
let finMovimiento;

function prepararMovimiento(plegables) {
  if (quieto) return;
  const partes = new Set();
  for (const plegable of plegables) {
    // la tarjeta que crece y su contenido
    partes.add(plegable.parentElement);
    for (const parte of plegable.firstElementChild.children) partes.add(parte);
    // lo que tiene debajo, subiendo hasta la pantalla
    for (let e = plegable; e && !e.matches('.pantalla'); e = e.parentElement)
      for (let otro = e.nextElementSibling; otro; otro = otro.nextElementSibling) partes.add(otro);
  }
  const pantalla = $('.pantalla.activo');
  pantalla.querySelectorAll(SE_ESTIRAN).forEach((parte) => partes.add(parte));
  partes.forEach((parte) => {
    parte.classList.add('en-movimiento');
    enMovimiento.add(parte);
  });
  clearTimeout(finMovimiento);
  finMovimiento = setTimeout(() => {
    enMovimiento.forEach((parte) => parte.classList.remove('en-movimiento'));
    enMovimiento = new Set();
  }, MS_PLEGAR);
}

/* ---------- Abrir o cerrar uno o varios a la vez ---------- */
function plegar(botones, abrir) {
  prepararMovimiento(botones.map((boton) => boton.nextElementSibling));
  botones.forEach((boton) => boton.setAttribute('aria-expanded', abrir));
}

alPulsar('[data-plegar]', (boton) =>
  plegar([boton], boton.getAttribute('aria-expanded') !== 'true'),
);
