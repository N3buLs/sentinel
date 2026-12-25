/* ============================================================
   PANTALLA: RESULTADO
   ------------------------------------------------------------
   Tiene dos versiones:
     - con causa: problema, gravedad, detalles y métricas
     - sin causa: qué se ha comprobado y qué no se ha podido
   Debajo, las dos enseñan recomendaciones y evidencias.
   ============================================================ */

const tituloTarjeta = (nombreIcono, texto) =>
  `<h2 class="titulo-tarjeta">${icono(nombreIcono)}${texto}</h2>`;

/* ---------- Versión sin causa clara ---------- */
function crearSinCausa(resultado, evidencias) {
  const linea = (dibujo, titulo, texto) =>
    `<li>${icono(dibujo)}<span>${titulo}<small>${texto}</small></span></li>`;
  return `<div class="tarjeta problema sin-gravedad">
      <span class="icono-grande">${icono('lupa')}</span>
      <div><h2>${resultado.titulo}</h2><p>${resultado.resumen}</p></div>
    </div>
    <div class="comprobado">
      <div class="tarjeta lista-comprobado">
        ${tituloTarjeta('visto', 'Qué se ha comprobado')}
        <ul>${evidencias.map((e) => linea('visto', e.que, e.resultado)).join('')}</ul>
      </div>
      <div class="tarjeta lista-comprobado">
        ${tituloTarjeta('info', 'Qué no se ha podido comprobar')}
        <ul>${resultado.sinComprobar.map((e) => linea('info', e.que, e.motivo)).join('')}</ul>
      </div>
    </div>`;
}

/* ---------- Versión con causa: gravedad ---------- */
function crearGravedad({ gravedad }) {
  // el color de la caja cambia: amarillo si es leve, naranja (en el CSS) si es alta, rojo si es crítica
  const color = gravedad < 2 ? '#E5F779' : gravedad > 2 ? '#FFA98C' : '';
  const escala = GRAVEDADES.map((nombre, i) => {
    const tramo = i > gravedad ? 'transparent' : COLORES_GRAVEDAD[i];
    return `<span><i style="--orden:${i};--color-tramo:${tramo}"></i>${nombre}</span>`;
  });
  return `<div class="panel-gravedad">
    <div><b>Nivel de gravedad</b><button data-explicar="motivoGravedad" aria-label="Por qué este nivel">${icono('info')}</button></div>
    <span class="nivel-gravedad" ${color ? `style="background:${color}"` : ''}>${icono('aviso')}${GRAVEDADES[gravedad]}</span>
    <div class="escala">${escala.join('')}</div>
  </div>`;
}

/* ---------- Versión con causa: problema, detalles y métricas ---------- */
function crearConCausa(caso, resultado) {
  const metrica = (dibujo, nombre, valor) =>
    `<div><u>${icono(dibujo)}</u><span>${nombre}<b>${valor}</b></span></div>`;
  const explicarRespaldo = `<button data-explicar="motivoRespaldo" aria-label="Por qué este respaldo">${icono('info')}</button>`;
  return `<div class="tarjeta problema">
      <span class="icono-grande">${icono(caso.icono)}</span>
      <div><span class="etiqueta">Problema 01 / ${caso.nombre}</span><h2>${resultado.titulo}</h2><p>${resultado.resumen}</p></div>
      ${crearGravedad(resultado)}
    </div>
    <div class="mitades">
      <div class="tarjeta">${tituloTarjeta('documento', 'Detalles del problema')}<p>${resultado.detalle}</p></div>
      <div class="tarjeta">
        ${tituloTarjeta('barras', 'Métricas clave')}
        <div class="metricas">
          ${resultado.metricas.map((m) => metrica(m.icono, m.nombre, m.valor)).join('')}
          ${metrica('capas', 'Respaldo de la hipótesis', `${resultado.respaldo} ${explicarRespaldo}`)}
        </div>
      </div>
    </div>`;
}

/* ---------- Evidencias técnicas: cada una se abre para ver de dónde sale ---------- */
function crearEvidencia(evidencia) {
  const [dibujo, tipo] = TIPOS_EVIDENCIA[evidencia.tipo];
  return `<div class="evidencia">
    <button aria-expanded="false" data-plegar>
      ${icono(dibujo)}<span>${evidencia.resultado}</span>
      <span class="etiqueta">${icono(dibujo)}${tipo}</span>
      <span class="relevancia">${evidencia.relevante ? 'Relevante' : 'Normal'}</span>
      ${icono('derecha', 'flecha')}
    </button>
    <div class="plegable"><div><dl>
      <dt>Comprobación</dt><dd>${evidencia.que}</dd>
      <dt>Consultado en</dt><dd>${evidencia.origen}</dd>
      <dt>Agente</dt><dd>${evidencia.agente}</dd>
    </dl></div></div>
  </div>`;
}

const crearEvidencias = (evidencias) =>
  `<div class="tarjeta evidencias">
    <button aria-expanded="true" data-plegar>
      <span class="titulo-tarjeta negrita">${icono('capas')}Evidencias técnicas (${evidencias.length})</span>
      ${icono('derecha', 'flecha')}
    </button>
    <div class="plegable"><div>${relevantesPrimero(evidencias).map(crearEvidencia).join('')}</div></div>
  </div>`;

/* ---------- Entrar en la pantalla ---------- */
function mostrarResultado(clave) {
  // si se llega escribiendo la dirección, se busca ese caso o se crea un ejemplo
  if (CASOS[clave] && diagnosticoAbierto.caso !== clave)
    diagnosticoAbierto = diagnosticos.find((diagnostico) => diagnostico.caso === clave) || {
      caso: clave,
      texto: CASOS[clave].descripcion,
      fecha: 'Ejemplo',
      duracion: '00:12',
    };

  const caso = CASOS[diagnosticoAbierto.caso];
  const { resultado } = caso;
  const evidencias = evidenciasDe(diagnosticoAbierto.caso);
  const numAgentes = caso.agentes.length;

  $('#subtitulo').textContent = resultado.sinCausa
    ? 'Análisis completado. No se ha podido identificar una causa.'
    : 'Análisis completado. Se identificó el problema principal y las recomendaciones para resolverlo.';

  mostrarBarra(
    'terminado',
    `<div><span class="pildora">${icono('visto')}<span class="destacado">Análisis completado</span></span></div>
    <h2>${resultado.sinCausa ? 'Sin causa clara' : '1 problema detectado'}</h2>
    <p>${numAgentes} agentes · ${evidencias.length} evidencias analizadas</p>`,
    `<div class="datos-barra">
      ${datoBarra('cronometro', 'Tiempo total', diagnosticoAbierto.duracion)}
      ${datoBarra('capas', 'Agentes', numAgentes + ' / ' + numAgentes)}
      ${datoBarra('documento', 'Evidencias', evidencias.length)}
    </div>`,
  );

  $('#resultado').innerHTML = `
    ${resultado.sinCausa ? crearSinCausa(resultado, evidencias) : crearConCausa(caso, resultado)}
    <div class="tarjeta recomendaciones">
      ${tituloTarjeta('bombilla', resultado.sinCausa ? 'Qué puedes hacer ahora' : 'Recomendaciones')}
      ${listaNumerada(resultado.recomendaciones)}
    </div>
    ${crearEvidencias(evidencias)}
    <div class="acciones">
      <p class="nota">${icono('info')}Diagnóstico de solo lectura. No se han realizado cambios en el sistema.</p>
      <button class="boton" data-exportar-resultado>${icono('documento')}Exportar informe</button>
      <button class="boton principal" data-ir="diagnostico">${icono('lupa')}Nuevo diagnóstico</button>
    </div>`;
}

/* ---------- Botones ---------- */
alPulsar('[data-exportar-resultado]', () => exportarResultado(diagnosticoAbierto));
// los botones de información explican por qué se ha puesto ese nivel
alPulsar('[data-explicar]', (boton) =>
  mostrarAviso(CASOS[diagnosticoAbierto.caso].resultado[boton.dataset.explicar]),
);
