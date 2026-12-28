/* ============================================================
   PANTALLA: INFORMES
   A la izquierda, la tabla. A la derecha, el informe elegido
   ============================================================ */

/* ---------- Lo que recuerda la pantalla ---------- */
const FILTROS_INFORMES = { busqueda: '', periodo: '30', tipo: '', estado: '', pagina: 1 };
const estadoInformes = {
  ...FILTROS_INFORMES,
  elegido: 24, // número del informe que se ve a la derecha
  pestana: 0,
  antiguosPrimero: false,
  marcados: new Set(), // los que tienen la casilla marcada
  rehacer: true,
};

const filtrarInformes = (filtro) => (valor) => {
  estadoInformes[filtro] = valor;
  estadoInformes.pagina = 1;
  pintarInformes();
};

/* ---------- Tipo y estado de un informe ---------- */
const tipoInforme = (registro) => (registro.esAnalisis ? 'Análisis' : 'Diagnóstico');
function iconoTipo(registro) {
  if (registro.esAnalisis) return registro.icono === 'wifi' ? 'escudo' : registro.icono;
  return registro.icono === 'almacen' ? 'almacen' : 'pantalla';
}
const etiquetaEstado = ({ estado }) =>
  `<span class="estado estado-${estado}">${icono(ICONOS_ESTADO[estado])}${ESTADOS[estado]}</span>`;

/* ---------- Entrar en la pantalla ---------- */
function mostrarInformes(soloPreparar) {
  if (!soloPreparar) {
    const conEstado = (estado) => REGISTROS.filter((r) => r.estado === estado).length;
    mostrarCifras(13, [
      ['documento', REGISTROS.length, 'Informes generados'],
      ['visto-circulo', conEstado(0), 'Completados'],
      ['aviso', conEstado(1), 'Con hallazgos críticos'],
      ['barras', '6 MB', 'Tamaño total'],
    ]);
  }
  if (!estadoInformes.rehacer) return;
  estadoInformes.rehacer = false;
  crearInformes();

  // se abre la página en la que está el informe elegido
  const posicion = filtradosInformes().findIndex((r) => r.numero === estadoInformes.elegido);
  estadoInformes.pagina = posicion < 0 ? 1 : paginaDe(posicion);
  pintarInformes();
  pintarDetalle();
}

/* ---------- Filtros y estructura de la tabla ---------- */
function crearInformes() {
  $('#informes').innerHTML = `
    <div class="filtros filtros-informes">
      <button class="boton principal" data-ir="diagnostico">${icono('mas')}Nuevo informe</button>
      ${crearBuscador('buscar-informes', 'Buscar informes...', estadoInformes.busqueda)}
      ${crearDesplegable('informes-periodo', {
        icono: 'calendario',
        etiqueta: 'Fechas',
        valor: estadoInformes.periodo,
        opciones: comoOpciones(PERIODOS),
        alElegir: filtrarInformes('periodo'),
      })}
      ${crearDesplegable('informes-tipo', {
        icono: 'capas',
        etiqueta: 'Tipo',
        valor: estadoInformes.tipo,
        opciones: comoOpciones([
          ['', 'Todos los tipos'],
          ['0', 'Diagnóstico'],
          ['1', 'Análisis'],
        ]),
        alElegir: filtrarInformes('tipo'),
      })}
      ${crearDesplegable('informes-estado', {
        icono: 'etiqueta',
        etiqueta: 'Estado',
        valor: estadoInformes.estado,
        opciones: comoOpciones([
          ['', 'Todos los estados'],
          ...ESTADOS.map((nombre, i) => [String(i), nombre]),
        ]),
        alElegir: filtrarInformes('estado'),
      })}
    </div>
    <div class="informes-columnas">
      <div class="tarjeta informes-tabla">
        <div class="tabla-cabecera">
          <input type="checkbox" id="marcar-todos" aria-label="Seleccionar todos los de esta página">
          <b>Informe</b><b>Tipo</b><b>Estado</b>
          <button data-ordenar><b>Fecha</b>${icono('abajo')}</button>
        </div>
        <div id="filas-informes"></div>
        <div class="pie-lista" id="paginas-informes"></div>
      </div>
      <div class="tarjeta informe-detalle" id="detalle-informe"></div>
    </div>`;

  $('#buscar-informes').oninput = (evento) => filtrarInformes('busqueda')(evento.target.value);
  $('#marcar-todos').onchange = (evento) => {
    informesEnPagina().forEach((r) => marcarInforme(r.numero, evento.target.checked));
    pintarInformes(true);
  };
}

function filtradosInformes() {
  const { busqueda, periodo, tipo, estado, antiguosPrimero } = estadoInformes;
  const lista = REGISTROS.filter(
    (r) =>
      coincide(r, busqueda) &&
      (!periodo || r.hace < +periodo) &&
      (!tipo || (r.esAnalisis ? '1' : '0') === tipo) &&
      (!estado || r.estado === +estado),
  );
  return antiguosPrimero ? lista.reverse() : lista;
}
const informesEnPagina = () => enPagina(filtradosInformes(), estadoInformes.pagina);

/* ---------- Una fila de la tabla ---------- */
const menuInforme = (registro) =>
  crearDesplegable('informe-' + registro.numero, {
    menu: true,
    etiqueta: 'Más opciones de ' + idInforme(registro),
    opciones: [
      { valor: 'pdf', texto: 'Exportar PDF', icono: 'descargar' },
      { valor: 'html', texto: 'Exportar HTML', icono: 'documento' },
      { valor: 'historial', texto: 'Ver en el historial', icono: 'historial' },
    ],
    alElegir: (accion) =>
      accion === 'historial' ? verEnHistorial(registro) : exportarInforme(registro, accion),
  });

function crearFila(registro, i) {
  const elegido = registro.numero === estadoInformes.elegido;
  const marcado = estadoInformes.marcados.has(registro.numero);
  return `<div class="informe-fila ${elegido ? 'activo' : ''}" style="--orden:${i}" data-numero="${registro.numero}">
    <input type="checkbox" data-marcar="${registro.numero}" ${marcado ? 'checked' : ''} aria-label="Seleccionar ${idInforme(registro)}">
    <button class="informe-boton" data-ver-informe aria-pressed="${elegido}">
      ${icono('informe', 'icono-informe')}
      <span class="texto-doble"><b>${idInforme(registro)}</b><small>${escapar(registro.titulo)}</small></span>
      <span class="informe-tipo">${icono(iconoTipo(registro))}${tipoInforme(registro)}</span>
      ${etiquetaEstado(registro)}
      <time>${textoDia(registro.hace)}, ${registro.hora}</time>
    </button>
    ${menuInforme(registro)}
  </div>`;
}

/* ---------- La tabla ----------
   sinEntrada: actualiza sin repetir la animación de las filas */
function pintarInformes(sinEntrada) {
  const visibles = informesEnPagina();
  $('[data-ordenar] .icono').style.transform = estadoInformes.antiguosPrimero
    ? 'rotate(180deg)'
    : '';
  $('#filas-informes').className = sinEntrada ? 'sin-entrada' : '';
  $('#filas-informes').innerHTML = visibles.map(crearFila).join('') || SIN_RESULTADOS;
  pintarMarcados();
}

/* ---------- Casillas ---------- */
const marcarInforme = (numero, marcado) =>
  estadoInformes.marcados[marcado ? 'add' : 'delete'](numero);

// Pie de la tabla y casilla de "todos", que queda a medias si solo hay algunos
function pintarMarcados() {
  const { marcados, pagina } = estadoInformes;
  $('#paginas-informes').innerHTML = crearPaginador(filtradosInformes().length, pagina, 'informes');
  if (marcados.size)
    $('#paginas-informes p').textContent =
      marcados.size === 1 ? '1 informe seleccionado' : marcados.size + ' informes seleccionados';

  const visibles = informesEnPagina();
  const cuantos = visibles.filter((r) => marcados.has(r.numero)).length;
  $('#marcar-todos').checked = cuantos > 0 && cuantos === visibles.length;
  $('#marcar-todos').indeterminate = cuantos > 0 && cuantos < visibles.length;
}

/* ---------- El informe elegido ---------- */
const PESTANAS = [
  ['documento', 'Resumen'],
  ['aviso', 'Hallazgos'],
  ['capas', 'Evidencias'],
  ['info', 'Detalles'],
];

// Datos que salen en "Detalles" y también en los archivos exportados
const datosInforme = (registro) => [
  ['Identificador', idInforme(registro)],
  ['Tipo', tipoInforme(registro)],
  ['Fecha', textoDia(registro.hace) + ', ' + registro.hora],
  ['Origen', textoOrigen(registro.real)],
  ['Equipo', 'Equipo local'],
  ['Sistema', 'Windows 11 Pro'],
];
const resumenLargo = (registro) => registro.resumenLargo || registro.detalle;
const tablaDatos = (registro) =>
  `<dl>${datosInforme(registro)
    .map(([nombre, valor]) => `<dt>${nombre}</dt><dd>${valor}</dd>`)
    .join('')}</dl>`;

const contenidoPestana = (registro) =>
  [
    `<p>${escapar(resumenLargo(registro))}</p>`,
    `<p><b>${escapar(registro.titulo)}.</b> ${escapar(registro.resumen)}</p>`,
    lineasEvidencia(registro.evidencias),
    tablaDatos(registro),
  ][estadoInformes.pestana];

const crearAcordeon = (dibujo, titulo, contenido) =>
  `<div class="acordeon">
    <button aria-expanded="false" data-plegar>${icono(dibujo)}<b>${titulo}</b>${icono('derecha', 'flecha')}</button>
    <div class="plegable"><div><div class="acordeon-texto">${contenido}</div></div></div>
  </div>`;

const informeElegido = () => buscarRegistro(estadoInformes.elegido) || REGISTROS[0];

function pintarDetalle() {
  const registro = informeElegido();
  const { pestana } = estadoInformes;
  $('#detalle-informe').innerHTML = `
    <div class="detalle-cabecera">
      ${icono('informe', 'icono-informe')}
      <div>
        <h2>${idInforme(registro)}</h2>
        <p>${escapar(registro.titulo)}</p>
        <p class="detalle-fecha">${icono('calendario')}${textoDia(registro.hace)}, ${registro.hora}<i></i>${icono(iconoTipo(registro))}${tipoInforme(registro)}</p>
      </div>
      ${etiquetaEstado(registro)}
    </div>
    <div class="pestanas" role="tablist">
      <u style="transform:translateX(${pestana * 100}%)"></u>
      ${PESTANAS.map(([dibujo, nombre], i) => `<button role="tab" data-pestana="${i}" aria-selected="${i === pestana}">${icono(dibujo)}${nombre}</button>`).join('')}
    </div>
    <div class="contenido-pestana" id="contenido-pestana"><div>${contenidoPestana(registro)}</div></div>
    <div class="tres-datos">
      <div><span>${icono('cpu')}<b>Gravedad</b></span>${etiquetaGravedad(registro.gravedad)}</div>
      <div><span>${icono('barras')}<b>Impacto</b></span>${registro.impacto}</div>
      <div><span>${icono('reloj')}<b>Duración</b></span>${registro.duracion}</div>
    </div>
    ${crearAcordeon('bombilla', `Recomendaciones (${registro.recomendaciones.length})`, listaNumerada(registro.recomendaciones, false))}
    ${crearAcordeon('capas', `Evidencias técnicas (${registro.numEvidencias})`, lineasEvidencia(registro.evidencias))}
    ${crearAcordeon('info', 'Detalles del informe', tablaDatos(registro))}
    <div class="exportar">
      <div class="boton-doble">
        <button class="boton principal" data-exportar="pdf">${icono('descargar')}Exportar PDF</button>
        ${crearDesplegable('opciones-pdf', {
          etiqueta: 'Opciones de PDF',
          valor: '',
          opciones: comoOpciones([
            ['pdf', 'PDF completo'],
            ['corto', 'Solo el resumen'],
          ]),
          alElegir: (formato) => exportarInforme(registro, formato),
        })}
      </div>
      <button class="boton" data-exportar="html">${icono('documento')}Exportar HTML</button>
      <button class="boton" data-exportar="zip">${icono('zip')}Exportar ZIP</button>
      <button class="boton" data-exportar="compartir">${icono('compartir')}Compartir</button>
    </div>`;
}

/* ---------- Llegar desde Historial, con un informe elegido ---------- */
function verEnInformes(registro) {
  Object.assign(estadoInformes, FILTROS_INFORMES, {
    periodo: '',
    elegido: registro.numero,
    rehacer: true,
  });
  irA('informes');
}

/* ---------- Botones ---------- */
alPulsar('[data-ver-informe]', (boton) => {
  estadoInformes.elegido = +boton.parentNode.dataset.numero;
  $$('.informe-fila').forEach((fila) => {
    const elegido = +fila.dataset.numero === estadoInformes.elegido;
    fila.classList.toggle('activo', elegido);
    fila.querySelector('.informe-boton').setAttribute('aria-pressed', elegido);
  });
  pintarDetalle();
});

alPulsar('[data-ordenar]', () => {
  estadoInformes.antiguosPrimero = !estadoInformes.antiguosPrimero;
  estadoInformes.pagina = 1;
  pintarInformes();
});

alPulsar('#paginas-informes [data-pagina]', (boton) => {
  estadoInformes.pagina = +boton.dataset.pagina;
  pintarInformes();
});

alPulsar('[data-pestana]', (boton) => {
  estadoInformes.pestana = +boton.dataset.pestana;
  $('.pestanas u').style.transform = `translateX(${estadoInformes.pestana * 100}%)`;
  $$('.pestanas button').forEach((otro) => otro.setAttribute('aria-selected', otro === boton));
  $('#contenido-pestana').innerHTML = `<div>${contenidoPestana(informeElegido())}</div>`;
});

alPulsar('[data-exportar]', (boton) => exportarInforme(informeElegido(), boton.dataset.exportar));

document.addEventListener('change', (evento) => {
  const { marcar } = evento.target.dataset;
  if (!marcar) return;
  marcarInforme(+marcar, evento.target.checked);
  pintarMarcados();
});
