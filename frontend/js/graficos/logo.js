/* ============================================================
   LOGOTIPO: la manada, tres cabezas de lobo
   ------------------------------------------------------------
   Las tres cabezas son el mismo dibujo en distinto sitio y tamaño.
   Está aquí, y no en un archivo .svg, para que el CSS pueda mover
   las orejas, los ojos y las cabezas (css/estructura.css).
   ============================================================ */

/* ---------- Ojos y hocico: son huecos, por eso van en una máscara ----------
   En una máscara, lo blanco se ve y lo negro queda recortado */
const recorteLobo = (id, ojos) =>
  `<mask id="${id}" maskUnits="userSpaceOnUse" x="-10" y="-10" width="120" height="120">
    <path fill="#fff" d="M-10-10h120v120H-10z"/>
    <g class="ojos ${ojos}">
      <path d="m20 50 20 9-4 7-12-4z"/>
      <path d="m20 50 20 9-4 7-12-4z" transform="matrix(-1 0 0 1 100 0)"/>
    </g>
    <path d="M42 80h16l-8 9z"/>
  </mask>`;

/* ---------- Una cabeza: media cara y la misma reflejada, más oscura ---------- */
const CARA = 'M50.3 27 38 28 13 40 4 58 17 62 21 76 36 80 43 93 50.3 97z';
const OREJA = 'M12 44 15 3 42 29z';
const cabezaLobo = (recorte, posicion) =>
  `<g fill="#D2FB04" transform="${posicion}"><g mask="url(#${recorte})">
    <path class="oreja" d="${OREJA}"/>
    <path d="${CARA}"/>
    <g transform="matrix(-1 0 0 1 100 0)" opacity=".58">
      <path class="oreja oreja-derecha" d="${OREJA}"/>
      <path d="${CARA}"/>
    </g>
  </g></g>`;

/* ---------- El conjunto ----------
   Son cuatro dibujos uno encima de otro: los dos lobos de los lados, un
   contorno negro y el lobo central. El contorno tapa a los de los lados y
   deja un borde alrededor del central, como si estuvieran detrás.
   Van separados para que cada uno se mueva sin volver a dibujar los demás. */
const dibujoLogo = (clase, contenido) =>
  `<svg class="${clase}" viewBox="0 0 150 82"><g transform="translate(-14 0)">${contenido}</g></svg>`;

const CONTORNO =
  'M50 22 12 1 9 40-2 60 14 67 18 81 34 86 41 99 50 103 59 99 66 86 82 81 86 67 102 60 91 40 88 1z';

$('.logo').insertAdjacentHTML(
  'afterbegin',
  `<div class="manada" aria-hidden="true">
    ${dibujoLogo('lobo-lado', recorteLobo('lobo-2', 'ojos-izquierda') + cabezaLobo('lobo-2', 'translate(-1 17) scale(.5)'))}
    ${dibujoLogo('lobo-lado lobo-derecho', recorteLobo('lobo-3', 'ojos-derecha') + cabezaLobo('lobo-3', 'translate(129 17) scale(.5)'))}
    ${dibujoLogo('', `<path fill="#000" transform="translate(49 2) scale(.8)" d="${CONTORNO}"/>`)}
    ${dibujoLogo('lobo-centro', recorteLobo('lobo-1', 'ojos-centro') + cabezaLobo('lobo-1', 'translate(49 2) scale(.8)'))}
  </div>`,
);
