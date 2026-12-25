/* ============================================================
   DESPLEGABLES
   ------------------------------------------------------------
   Hay tres clases, y las tres se crean con crearDesplegable():
     - normal:   se elige una opción (filtros, ajustes)
     - multiple: se marcan varias (agentes activos)
     - menu:     botón de tres puntos con acciones

   Opciones que acepta:
     valor     lo que está elegido (una lista si es multiple)
     opciones  lista de { valor, texto, icono, desactivada }
     alElegir  función que se llama con el valor nuevo
     icono     dibujo del botón
     etiqueta  nombre para lectores de pantalla
   ============================================================ */

// Los que hay creados, por su clave
const desplegables = {};

/* ---------- Crear el HTML ---------- */
const estaElegida = (d, opcion) =>
  d.multiple ? d.valor.includes(opcion.valor) : opcion.valor === d.valor;

const textoDesplegable = (d) =>
  d.multiple
    ? `${d.valor.length} seleccionados`
    : (d.opciones.find((opcion) => opcion.valor === d.valor) || d.opciones[0]).texto;

const listaDesplegable = (d) =>
  d.opciones
    .map((opcion) => {
      const desactivada = opcion.desactivada ? 'disabled' : '';
      return d.menu
        ? `<button data-valor="${opcion.valor}" ${desactivada}>${icono(opcion.icono)}<span>${opcion.texto}</span></button>`
        : `<button data-valor="${opcion.valor}" ${desactivada} aria-pressed="${estaElegida(d, opcion)}"><span>${opcion.texto}</span>${icono('visto', 'elegido')}</button>`;
    })
    .join('');

function crearDesplegable(clave, d) {
  desplegables[clave] = d;
  const boton = d.menu
    ? icono('puntos')
    : `${d.icono ? icono(d.icono) : ''}<span>${textoDesplegable(d)}</span>${icono(d.multiple ? 'derecha' : 'abajo', 'desplegable-flecha')}`;
  return `<div class="desplegable ${d.menu ? 'menu-puntos' : ''}" data-clave="${clave}">
    <button class="desplegable-boton" aria-haspopup="true" aria-expanded="false" aria-label="${d.etiqueta || ''}">${boton}</button>
    <div class="desplegable-lista">${listaDesplegable(d)}</div>
  </div>`;
}

// Atajo para escribir las opciones como pares: [['7', 'Últimos 7 días'], ...]
const comoOpciones = (pares) => pares.map(([valor, texto]) => ({ valor, texto }));

/* ---------- Abrir y cerrar ---------- */
function cerrarDesplegables(menos) {
  $$('.desplegable.abierto').forEach((elemento) => {
    if (elemento === menos) return;
    elemento.classList.remove('abierto', 'hacia-arriba');
    elemento.firstElementChild.setAttribute('aria-expanded', 'false');
  });
}

function alternarDesplegable(elemento, boton, conTeclado) {
  const abierto = elemento.classList.toggle('abierto');
  boton.setAttribute('aria-expanded', abierto);
  if (!abierto) return;
  // si no cabe por debajo, se abre hacia arriba
  const lista = elemento.querySelector('.desplegable-lista');
  const fin = boton.getBoundingClientRect().bottom + lista.offsetHeight + 12;
  elemento.classList.toggle('hacia-arriba', fin > innerHeight);
  if (conTeclado) lista.querySelector('button:not(:disabled)').focus();
}

/* ---------- Elegir una opción ---------- */
function marcarVarias(elemento, d, opcion) {
  const { valor } = opcion.dataset;
  const nuevas = d.valor.includes(valor)
    ? d.valor.filter((otro) => otro !== valor)
    : [...d.valor, valor];
  if (!nuevas.length) return mostrarAviso('Tiene que quedar al menos un agente activo');
  d.valor = nuevas;
  opcion.setAttribute('aria-pressed', nuevas.includes(valor));
  elemento.querySelector('.desplegable-boton span').textContent = textoDesplegable(d);
  d.alElegir(nuevas);
}

function elegirUna(elemento, d, opcion) {
  const { valor } = opcion.dataset;
  cerrarDesplegables();
  if (!d.menu) {
    d.valor = valor;
    elemento.querySelector('.desplegable-boton span').textContent = textoDesplegable(d);
    elemento.querySelector('.desplegable-lista').innerHTML = listaDesplegable(d);
    elemento.firstElementChild.focus();
  }
  d.alElegir(valor);
}

/* ---------- Ratón: pulsar fuera también los cierra ---------- */
document.addEventListener('click', (evento) => {
  const elemento = evento.target.closest('.desplegable');
  const boton = evento.target.closest('.desplegable-boton');
  const opcion = evento.target.closest('.desplegable-lista button');
  cerrarDesplegables(elemento);
  if (!elemento) return;
  if (boton)
    alternarDesplegable(elemento, boton, !evento.detail); // detail es 0 con el teclado
  else if (opcion) {
    const d = desplegables[elemento.dataset.clave];
    (d.multiple ? marcarVarias : elegirUna)(elemento, d, opcion);
  }
});

/* ---------- Teclado: Escape cierra y las flechas mueven ---------- */
addEventListener('keydown', (evento) => {
  const elemento = $('.desplegable.abierto');
  if (!elemento) return;
  if (evento.key === 'Escape') {
    cerrarDesplegables();
    elemento.firstElementChild.focus();
  } else if (evento.key === 'ArrowUp' || evento.key === 'ArrowDown') {
    evento.preventDefault();
    const botones = [...elemento.querySelectorAll('.desplegable-lista button:not(:disabled)')];
    const siguiente =
      botones.indexOf(document.activeElement) + (evento.key === 'ArrowDown' ? 1 : -1);
    botones[(siguiente + botones.length) % botones.length].focus();
  }
});
