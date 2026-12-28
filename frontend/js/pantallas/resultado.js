/* ============================================================
   PANTALLA: RESULTADO
   ------------------------------------------------------------
   Arriba, la escala con los cuatro niveles de respuesta y el
   problema. Lo que va debajo depende del nivel:
     1 y 2 -> detalles, prueba y métricas de la causa
     3     -> qué funciona y dónde está el fallo
     4     -> qué está bien y qué no se ha podido mirar
   Al final, siempre, recomendaciones y evidencias.
   ============================================================ */

const tituloTarjeta = (nombreIcono, texto) =>
  `<h2 class="titulo-tarjeta">${icono(nombreIcono)}${texto}</h2>`;

/* ---------- Escala de los cuatro niveles, con el actual resaltado ---------- */
const crearNiveles = (actual) =>
  `<ol class="niveles" aria-label="Nivel de respuesta">${Object.entries(NIVELES)
    .map(
      ([numero, nivel]) =>
        `<li ${+numero === actual ? 'aria-current="true"' : ''}><b>${numero}</b><span>${nivel.nombre}<small>${nivel.significado}</small></span></li>`,
    )
    .join('')}</ol>`;

/* ---------- Gravedad ---------- */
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

/* ---------- El problema. En el nivel 4 no hay avería, así que tampoco gravedad ---------- */
function crearProblema(caso, resultado) {
  const averia = resultado.nivel < 4;
  return `<div class="tarjeta problema ${averia ? '' : 'sin-gravedad'}">
    <span class="icono-grande">${icono(caso.icono)}</span>
    <div><span class="etiqueta">${averia ? 'Problema 01 / ' : ''}${caso.nombre}</span><h2>${resultado.titulo}</h2><p>${resultado.resumen}</p></div>
    ${averia ? crearGravedad(resultado) : ''}
  </div>`;
}

/* ---------- Niveles 1 y 2: detalles, prueba y métricas ---------- */
function crearCausa(resultado) {
  const metrica = (dibujo, nombre, valor) =>
    `<div><u>${icono(dibujo)}</u><span>${nombre}<b>${valor}</b></span></div>`;
  const explicarConfianza = `<button data-explicar="motivoConfianza" aria-label="Por qué esta confianza">${icono('info')}</button>`;
  const tituloPrueba = resultado.nivel === 1 ? 'Prueba que lo confirma' : 'Falta para confirmarlo';
  return `<div class="mitades">
    <div class="tarjeta">
      ${tituloTarjeta('documento', 'Detalles del problema')}
      <p>${resultado.detalle}</p>
      <p class="prueba"><b>${tituloPrueba}:</b> ${resultado.prueba}</p>
    </div>
    <div class="tarjeta">
      ${tituloTarjeta('barras', 'Métricas clave')}
      <div class="metricas">
        ${resultado.metricas.map((m) => metrica(m.icono, m.nombre, m.valor)).join('')}
        ${metrica('capas', `Confianza ${explicarConfianza}`, resultado.confianza)}
      </div>
    </div>
  </div>`;
}

/* ---------- Niveles 3 y 4: dos listas, lo que está bien y lo que no ---------- */
function crearListas(resultado, evidencias) {
  const lista = (dibujo, titulo, lineas) =>
    `<div class="tarjeta lista-comprobado">
      ${tituloTarjeta(dibujo, titulo)}
      <ul>${lineas.map(([que, texto]) => `<li>${icono(dibujo)}<span>${que}<small>${texto}</small></span></li>`).join('')}</ul>
    </div>`;
  const comoLineas = (lista) => lista.map((e) => [e.que, e.resultado]);
  const bien = comoLineas(evidencias.filter((e) => !e.relevante));
  const mal =
    resultado.nivel === 3
      ? lista('aviso', 'Dónde está el fallo', comoLineas(evidencias.filter((e) => e.relevante)))
      : lista(
          'info',
          'Qué no se ha podido comprobar',
          resultado.sinComprobar.map((e) => [e.que, e.motivo]),
        );
  return `<div class="comprobado">${lista('visto', 'Qué funciona bien', bien)}${mal}</div>`;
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
  // si se llega escribiendo la dirección, se busca ese ejemplo o se crea
  if (EJEMPLOS[clave] && diagnosticoAbierto.ejemplo !== clave)
    diagnosticoAbierto = diagnosticos.find((diagnostico) => diagnostico.ejemplo === clave) || {
      ejemplo: clave,
      texto: CASOS[EJEMPLOS[clave].caso].descripcion,
      fecha: 'Ejemplo',
      duracion: '00:12',
    };

  const { caso, agentes, resultado } = EJEMPLOS[diagnosticoAbierto.ejemplo];
  const nivel = NIVELES[resultado.nivel];
  const evidencias = evidenciasDe(diagnosticoAbierto.ejemplo);
  const numAgentes = agentes.length;

  $('#subtitulo').textContent = nivel.subtitulo;

  mostrarBarra(
    'terminado',
    `<div><span class="pildora">${icono('visto')}<span class="destacado">Análisis completado</span></span></div>
    <h2>${nivel.barra}</h2>
    <p>${numAgentes} agentes · ${evidencias.length} evidencias analizadas</p>`,
    `<div class="datos-barra">
      ${datoBarra('cronometro', 'Tiempo total', diagnosticoAbierto.duracion)}
      ${datoBarra('capas', 'Agentes', numAgentes + ' / ' + numAgentes)}
      ${datoBarra('documento', 'Evidencias', evidencias.length)}
    </div>`,
  );

  $('#resultado').innerHTML = `
    ${crearNiveles(resultado.nivel)}
    ${crearProblema(CASOS[caso], resultado)}
    ${resultado.nivel < 3 ? crearCausa(resultado) : crearListas(resultado, evidencias)}
    <div class="tarjeta recomendaciones">
      ${tituloTarjeta('bombilla', resultado.nivel === 4 ? 'Qué puedes hacer ahora' : 'Recomendaciones')}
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
  mostrarAviso(EJEMPLOS[diagnosticoAbierto.ejemplo].resultado[boton.dataset.explicar]),
);
