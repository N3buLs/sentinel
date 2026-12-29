/* ============================================================
   PANTALLA: HISTORIAL
   Línea de tiempo con las investigaciones, agrupadas por día
   ============================================================ */

/* ---------- Lo que recuerda la pantalla ---------- */
const FILTROS_HISTORIAL = { busqueda: '', periodo: '30', resultado: '', gravedad: '', pagina: 1 };
const estadoHistorial = {
  ...FILTROS_HISTORIAL,
  abierta: 24, // número de la investigación desplegada
  rehacer: true, // hay que volver a crear la pantalla al entrar
};

// Cambia un filtro, vuelve a la primera página y actualiza la lista
const filtrarHistorial = (filtro) => (valor) => {
  estadoHistorial[filtro] = valor;
  estadoHistorial.pagina = 1;
  pintarHistorial();
};

/* ---------- Entrar en la pantalla ----------
   soloPreparar: la crea por adelantado, sin tocar la barra negra */
function mostrarHistorial(soloPreparar) {
  if (!soloPreparar) {
    const conGravedad = (cumple) => REGISTROS.filter((r) => cumple(r.gravedad)).length;
    mostrarCifras(9.6, [
      ['documento', REGISTROS.length, 'Investigaciones'],
      ['aviso', conGravedad((g) => g > 1), 'Con gravedad alta'],
      ['barras', conGravedad((g) => g === 1), 'Con gravedad moderada'],
      ['visto-circulo', conGravedad((g) => g === 0), 'Con gravedad baja'],
    ]);
  }
  if (!estadoHistorial.rehacer) return;
  estadoHistorial.rehacer = false;
  crearHistorial();
  pintarHistorial();
}

/* ---------- Filtros ---------- */
function crearHistorial() {
  $('#historial').innerHTML = `
    <div class="filtros">
      ${crearBuscador('buscar-historial', 'Buscar en el historial...', estadoHistorial.busqueda)}
      ${crearDesplegable('historial-periodo', {
        icono: 'calendario',
        etiqueta: 'Fechas',
        valor: estadoHistorial.periodo,
        opciones: comoOpciones(PERIODOS),
        alElegir: filtrarHistorial('periodo'),
      })}
      ${crearDesplegable('historial-resultado', {
        icono: 'capas',
        etiqueta: 'Resultado',
        valor: estadoHistorial.resultado,
        opciones: comoOpciones([
          ['', 'Todos los resultados'],
          ['0', 'Completado'],
          ['2', 'Sin avería'],
          ['3', 'Incompleto'],
        ]),
        alElegir: filtrarHistorial('resultado'),
      })}
      ${crearDesplegable('historial-gravedad', {
        icono: 'etiqueta',
        etiqueta: 'Gravedad',
        valor: estadoHistorial.gravedad,
        opciones: comoOpciones([
          ['', 'Todas las gravedades'],
          ...GRAVEDADES.map((nombre, i) => [String(i), nombre]),
        ]),
        alElegir: filtrarHistorial('gravedad'),
      })}
      <button class="boton limpiar" data-limpiar>${icono('cerrar')}Limpiar filtros</button>
    </div>
    <div id="lista-historial"></div>
    <div class="pie-lista" id="paginas-historial"></div>`;
  $('#buscar-historial').oninput = (evento) => filtrarHistorial('busqueda')(evento.target.value);
}

function filtradosHistorial() {
  const { busqueda, periodo, resultado, gravedad } = estadoHistorial;
  return REGISTROS.filter(
    (r) =>
      coincide(r, busqueda) &&
      (!periodo || r.hace < +periodo) &&
      (!resultado || (r.estado >= 2 ? r.estado : 0) === +resultado) &&
      (!gravedad || r.gravedad === +gravedad),
  );
}

/* ---------- Una investigación de la lista ---------- */
const menuEntrada = (registro) =>
  crearDesplegable('historial-' + registro.numero, {
    menu: true,
    etiqueta: 'Más opciones de ' + registro.titulo,
    opciones: [
      { valor: 'ver', texto: 'Ver informe', icono: 'ojo' },
      { valor: 'exportar', texto: 'Exportar informe', icono: 'descargar' },
      { valor: 'repetir', texto: 'Repetir diagnóstico', icono: 'actualizar' },
    ],
    alElegir: (accion) => {
      if (accion === 'ver') verEnInformes(registro);
      else if (accion === 'exportar') exportarInforme(registro, 'html');
      else irA('diagnostico');
    },
  });

function crearEntrada(registro, orden) {
  const abierta = registro.numero === estadoHistorial.abierta;
  const sinCausa = registro.estado >= 2; // sin avería o incompleto
  return `<div class="entrada ${abierta ? 'abierta' : ''}" style="--orden:${orden}" data-numero="${registro.numero}">
    <div class="entrada-cabecera">
      <button class="entrada-boton" aria-expanded="${abierta}" data-abrir-entrada>
        ${icono('derecha', 'flecha')}
        <time>${registro.hora}</time>
        <span class="entrada-icono">${icono(registro.icono)}</span>
        <span class="texto-doble"><b>${escapar(registro.titulo)}</b><small>${escapar(registro.resumen)}</small></span>
        ${etiquetaGravedad(registro.gravedad)}
        <span class="entrada-estado ${sinCausa ? 'sin-averia' : ''}">${icono(sinCausa ? 'info' : 'visto-circulo')}${sinCausa ? ESTADOS[registro.estado] : 'Completado'}</span>
        <span class="entrada-evidencias" title="Evidencias">${icono('documento')}${registro.numEvidencias}</span>
      </button>
      ${menuEntrada(registro)}
    </div>
    <div class="plegable"><div><div class="entrada-panel">
      <div><h3>${icono('documento')}Detalles del problema</h3><p>${escapar(registro.detalle)}</p></div>
      <div><h3>${icono('bombilla')}Recomendaciones</h3>${listaNumerada(registro.recomendaciones)}</div>
      <div>
        <button aria-expanded="true" data-plegar><h3>${icono('capas')}Evidencias técnicas (${registro.numEvidencias})</h3>${icono('derecha', 'flecha')}</button>
        <div class="plegable"><div>${lineasEvidencia(registro.evidencias)}</div></div>
      </div>
    </div></div></div>
  </div>`;
}

/* ---------- La lista: una etiqueta por día y debajo sus investigaciones ---------- */
function crearDia(dias, cantidad, orden) {
  const nombre = cantidad > 1 ? 'investigaciones' : 'investigación';
  return `<div class="dia" style="--orden:${orden}"><i></i><b>${textoDia(dias)}</b><span>${cantidad} ${nombre}</span></div>`;
}

function pintarHistorial() {
  const lista = filtradosHistorial();
  let diaAnterior = null;
  let orden = 0; // turno de entrada: cada línea aparece un poco después
  const html = enPagina(lista, estadoHistorial.pagina)
    .map((registro) => {
      let dia = '';
      if (registro.hace !== diaAnterior) {
        diaAnterior = registro.hace;
        const cantidad = lista.filter((otro) => otro.hace === registro.hace).length;
        dia = crearDia(registro.hace, cantidad, orden++);
      }
      return dia + crearEntrada(registro, orden++);
    })
    .join('');
  $('#lista-historial').innerHTML = html
    ? `<div class="linea-tiempo"><i class="brillo-linea"><b></b></i>${html}</div>`
    : SIN_RESULTADOS;
  $('#paginas-historial').innerHTML = crearPaginador(
    lista.length,
    estadoHistorial.pagina,
    'investigaciones',
  );
}

/* ---------- Llegar desde Informes, con una investigación abierta ---------- */
function verEnHistorial(registro) {
  Object.assign(estadoHistorial, FILTROS_HISTORIAL, {
    periodo: '',
    pagina: paginaDe(REGISTROS.indexOf(registro)),
    abierta: registro.numero,
    rehacer: true,
  });
  irA('historial');
}

/* ---------- Botones ---------- */
// Abre una investigación y cierra la que estuviera abierta
alPulsar('[data-abrir-entrada]', (boton) => {
  const entrada = boton.closest('.entrada');
  const abrir = !entrada.classList.contains('abierta');
  const cambian = new Set([entrada, ...$$('.entrada.abierta')]);
  prepararMovimiento([...cambian].map((otra) => otra.querySelector('.plegable')));
  $$('.entrada.abierta').forEach((otra) => {
    otra.classList.remove('abierta');
    otra.querySelector('.entrada-boton').setAttribute('aria-expanded', 'false');
  });
  entrada.classList.toggle('abierta', abrir);
  boton.setAttribute('aria-expanded', abrir);
  estadoHistorial.abierta = abrir ? +entrada.dataset.numero : 0;
});

alPulsar('[data-limpiar]', () => {
  Object.assign(estadoHistorial, FILTROS_HISTORIAL, { rehacer: true });
  mostrarHistorial();
  mostrarAviso('Filtros limpiados');
});

alPulsar('#paginas-historial [data-pagina]', (boton) => {
  estadoHistorial.pagina = +boton.dataset.pagina;
  pintarHistorial();
});
