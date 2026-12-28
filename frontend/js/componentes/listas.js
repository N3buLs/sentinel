/* ============================================================
   LISTAS: piezas que comparten Historial e Informes
   ============================================================ */

/* ---------- Buscador ---------- */
const crearBuscador = (id, texto, valor) =>
  `<label class="buscador">${icono('lupa')}<input type="text" id="${id}" placeholder="${texto}" aria-label="${texto}" value="${escapar(valor)}"></label>`;

/* ---------- Etiqueta de gravedad ---------- */
const etiquetaGravedad = (gravedad) =>
  `<span class="gravedad gravedad-${gravedad}">${icono(ICONOS_GRAVEDAD[gravedad])}${GRAVEDADES[gravedad]}</span>`;

/* ---------- Evidencias en líneas grises ---------- */
const lineasEvidencia = (evidencias) =>
  evidencias
    .map(
      (evidencia, i) =>
        `<p class="linea-evidencia" style="--orden:${i}">${icono(evidencia.icono)}${escapar(evidencia.texto)}</p>`,
    )
    .join('');

/* ---------- Mensaje cuando los filtros no encuentran nada ---------- */
const SIN_RESULTADOS = `<div class="vacio">${icono('lupa')}<h2>No hay nada con esos filtros</h2><p class="suave">Prueba con otra búsqueda o límpialos.</p></div>`;

/* ---------- Páginas ---------- */
const POR_PAGINA = 5;
const enPagina = (lista, pagina) => lista.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
const paginaDe = (posicion) => Math.floor(posicion / POR_PAGINA) + 1;

// "Mostrando 1-5 de 24..." y los botones. Se ven como mucho cinco números
function crearPaginador(total, pagina, nombre) {
  const ultima = Math.max(1, Math.ceil(total / POR_PAGINA));
  const primeraVisible = Math.max(1, Math.min(pagina - 2, ultima - 4));
  const numeros = [];
  for (let i = primeraVisible; i <= Math.min(ultima, primeraVisible + 4); i++) numeros.push(i);

  const desde = (pagina - 1) * POR_PAGINA + 1;
  const hasta = Math.min(total, pagina * POR_PAGINA);
  const boton = (destino, contenido, etiqueta, atributo) =>
    `<button data-pagina="${destino}" ${atributo} aria-label="${etiqueta}">${contenido}</button>`;

  return `<p>${total ? `Mostrando ${desde}-${hasta} de ${total} ${nombre}` : ''}</p>
    <div class="paginas">
      ${boton(pagina - 1, icono('izquierda'), 'Página anterior', pagina < 2 ? 'disabled' : '')}
      <span>${numeros.map((i) => boton(i, i, 'Página ' + i, i === pagina ? 'aria-current="page"' : '')).join('')}</span>
      ${boton(pagina + 1, icono('derecha'), 'Página siguiente', pagina >= ultima ? 'disabled' : '')}
    </div>`;
}
