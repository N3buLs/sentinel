/* ============================================================
   PANTALLA: RESULTADO
   ------------------------------------------------------------
   Arriba, la escala con los cuatro niveles de respuesta y el
   problema. Lo que va debajo depende del nivel:
     1 y 2 -> detalles, prueba y métricas de la causa
     3     -> qué funciona y dónde está el fallo
     4     -> qué está bien y qué no se ha podido mirar
   Si se ha usado la IA local, su texto va aparte y con su nombre.
   Al final, siempre, recomendaciones y evidencias.

   Todo sale de la investigación que devuelve Python: aquí solo
   se le da forma.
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
function crearGravedad(gravedad) {
  // el color de la caja cambia: amarillo si es leve, naranja (en el CSS) si es alta, rojo si es crítica
  const color = gravedad < 2 ? '#E5F779' : gravedad > 2 ? '#FFA98C' : '';
  const escala = GRAVEDADES.map((nombre, i) => {
    const tramo = i > gravedad ? 'transparent' : COLORES_GRAVEDAD[i];
    return `<span><i style="--orden:${i};--color-tramo:${tramo}"></i>${nombre}</span>`;
  });
  return `<div class="panel-gravedad">
    <div><b>Nivel de gravedad</b><button data-explicar="gravedad" aria-label="Por qué este nivel">${icono('info')}</button></div>
    <span class="nivel-gravedad" ${color ? `style="background:${color}"` : ''}>${icono('aviso')}${GRAVEDADES[gravedad]}</span>
    <div class="escala">${escala.join('')}</div>
  </div>`;
}

/* ---------- El problema. En el nivel 4 no hay avería, así que tampoco gravedad ---------- */
function crearProblema(investigacion) {
  const { title, summary } = investigacion.diagnosis;
  const caso = casoDe(investigacion);
  const averia = nivelDe(investigacion) < 4;
  return `<div class="tarjeta problema ${averia ? '' : 'sin-gravedad'}">
    <span class="icono-grande">${icono(caso.icono)}</span>
    <div><span class="etiqueta">${averia ? 'Problema 01 / ' : ''}${caso.nombre}</span><h2>${escapar(title)}</h2><p>${escapar(summary)}</p></div>
    ${averia ? crearGravedad(gravedadDe(investigacion)) : ''}
  </div>`;
}

/* ---------- Niveles 1 y 2: detalles, prueba y métricas ---------- */
// Lo que demuestra la causa (nivel 1) o lo que falta para demostrarla (nivel 2)
// Si empatan dos causas, se dice lo que falta en cada una
const pruebaDe = ({ diagnosis, pending_checks }) =>
  diagnosis.proof ||
  pending_checks
    .filter((prueba) => diagnosis.hypothesis_ids.includes(prueba.hypothesis_id))
    .map((prueba) => prueba.description)
    .join(' También: ');

const confianzaDe = (causa) =>
  causa.status === 'confirmed' ? 'Confirmada' : CONFIANZAS[causa.confidence];

function crearCausa(investigacion) {
  const { detail, metrics } = investigacion.diagnosis;
  const metrica = (dibujo, nombre, valor) =>
    `<div><u>${icono(dibujo)}</u><span>${nombre}<b>${valor}</b></span></div>`;
  const explicarConfianza = `<button data-explicar="confianza" aria-label="Por qué esta confianza">${icono('info')}</button>`;
  const tituloPrueba = nivelDe(investigacion) === 1 ? 'Prueba que lo confirma' : 'Falta para confirmarlo';
  return `<div class="mitades">
    <div class="tarjeta">
      ${tituloTarjeta('documento', 'Detalles del problema')}
      <p>${escapar(detail)}</p>
      <p class="prueba"><b>${tituloPrueba}:</b> ${escapar(pruebaDe(investigacion))}</p>
    </div>
    <div class="tarjeta">
      ${tituloTarjeta('barras', 'Métricas clave')}
      <div class="metricas">
        ${metrics.map((m) => metrica(ICONOS_METRICA[m.kind], escapar(m.name), escapar(m.value))).join('')}
        ${metrica('capas', `Confianza ${explicarConfianza}`, confianzaDe(causaDe(investigacion)))}
      </div>
    </div>
  </div>`;
}

/* ---------- Niveles 3 y 4: dos listas, lo que está bien y lo que no ---------- */
function crearListas({ facts, limitations, diagnosis }) {
  const lista = (dibujo, titulo, lineas) =>
    `<div class="tarjeta lista-comprobado">
      ${tituloTarjeta(dibujo, titulo)}
      <ul>${lineas.map(([que, texto]) => `<li>${icono(dibujo)}<span>${escapar(que)}<small>${escapar(texto)}</small></span></li>`).join('')}</ul>
    </div>`;
  const comoLineas = (hechos) => hechos.map((hecho) => [hecho.label, hecho.text]);
  const bien = comoLineas(facts.filter((hecho) => diagnosis.ruled_out.includes(hecho.id)));
  const mal =
    diagnosis.level === 'fault_area'
      ? lista('aviso', 'Dónde está el fallo', comoLineas(facts.filter((hecho) => hecho.relevant)))
      : lista(
          'info',
          'Qué no se ha podido comprobar',
          limitations.map(({ subject, reason }) => [subject, reason]),
        );
  // si no se ha podido comprobar nada, no hay lista de lo que funciona
  const funciona = bien.length ? lista('visto', 'Qué funciona bien', bien) : '';
  return `<div class="comprobado">${funciona}${mal}</div>`;
}

/* ---------- IA local: explica, pero no decide ---------- */
function crearIA({ ai }) {
  if (!ai) return '';
  const lineas = [];
  if (ai.explanation) lineas.push(`<p>${escapar(ai.explanation)}</p>`);
  const otro = Object.values(CASOS).find(({ clave }) => clave && clave === ai.suggested_type);
  if (otro)
    lineas.push(`<p><b>Por lo que has escrito,</b> también conviene el diagnóstico de ${otro.nombre}.</p>`);
  if (!lineas.length) return '';
  return `<div class="tarjeta ia-local">
    ${tituloTarjeta('bombilla', ai.explanation ? 'Con otras palabras' : 'Sugerencia')}
    ${lineas.join('')}
    <p class="nota">${icono('info')}Escrito por la IA local (${escapar(ai.model)}). El diagnóstico lo deciden las reglas.</p>
  </div>`;
}

/* ---------- Evidencias técnicas: cada una se abre para ver de dónde sale ---------- */
function crearEvidencia(hecho, agente) {
  const [dibujo, tipo] = TIPOS_EVIDENCIA[hecho.category];
  return `<div class="evidencia">
    <button aria-expanded="false" data-plegar>
      ${icono(dibujo)}<span>${escapar(hecho.text)}</span>
      <span class="etiqueta">${icono(dibujo)}${tipo}</span>
      <span class="relevancia">${hecho.relevant ? 'Relevante' : 'Normal'}</span>
      ${icono('derecha', 'flecha')}
    </button>
    <div class="plegable"><div><dl>
      <dt>Comprobación</dt><dd>${escapar(hecho.label)}</dd>
      <dt>Consultado en</dt><dd>${escapar(hecho.read_from)}</dd>
      <dt>Agente</dt><dd>${AGENTES[agente].nombre}</dd>
    </dl></div></div>
  </div>`;
}

function crearEvidencias({ runs, facts }) {
  // el agente está en la consulta de la que salió cada hecho
  const agenteDe = (hecho) => runs.find((consulta) => consulta.id === hecho.run_id).agent;
  const lineas = relevantesPrimero(facts).map((hecho) => crearEvidencia(hecho, agenteDe(hecho)));
  return `<div class="tarjeta evidencias">
    <button aria-expanded="true" data-plegar>
      <span class="titulo-tarjeta negrita">${icono('capas')}Evidencias técnicas (${facts.length})</span>
      ${icono('derecha', 'flecha')}
    </button>
    <div class="plegable"><div>${lineas.join('')}</div></div>
  </div>`;
}

/* ---------- Entrar en la pantalla ---------- */
// Si se llega con otra dirección, se busca ese diagnóstico o se abre un ejemplo: #/resultado/dns
function abrirDiagnostico(id) {
  if (diagnosticoAbierto.investigacion.id === id) return;
  const guardado = diagnosticos.find(({ investigacion }) => investigacion.id === id);
  if (guardado) diagnosticoAbierto = guardado;
  else if (EJEMPLOS[id]) {
    const { investigacion } = EJEMPLOS[id];
    const description = casoDe(investigacion).descripcion;
    diagnosticoAbierto = { investigacion: { ...investigacion, description }, fecha: 'Ejemplo' };
  }
}

function mostrarResultado(id) {
  abrirDiagnostico(id);
  const { investigacion } = diagnosticoAbierto;
  const { runs, facts, diagnosis } = investigacion;
  const numero = nivelDe(investigacion);
  const nivel = { ...NIVELES[numero], ...SIN_COMPROBAR[diagnosis.coverage] };
  const numAgentes = new Set(runs.map((consulta) => consulta.agent)).size;

  $('#subtitulo').textContent = nivel.subtitulo;

  mostrarBarra(
    'terminado',
    `<div><span class="pildora">${icono('visto')}<span class="destacado">Análisis completado</span></span></div>
    <h2>${nivel.barra}</h2>
    <p>${numAgentes} agentes · ${facts.length} evidencias analizadas · ${investigacion.ai ? 'Reglas e IA local' : 'Solo reglas'}</p>`,
    `<div class="datos-barra">
      ${datoBarra('cronometro', 'Tiempo total', duracionDe(investigacion))}
      ${datoBarra('capas', 'Agentes', numAgentes + ' / ' + numAgentes)}
      ${datoBarra('documento', 'Evidencias', facts.length)}
    </div>`,
  );

  $('#resultado').innerHTML = `
    ${crearNiveles(numero)}
    ${crearProblema(investigacion)}
    ${numero < 3 ? crearCausa(investigacion) : crearListas(investigacion)}
    ${crearIA(investigacion)}
    <div class="tarjeta recomendaciones">
      ${tituloTarjeta('bombilla', numero === 4 ? 'Qué puedes hacer ahora' : 'Recomendaciones')}
      ${listaNumerada(diagnosis.next_steps)}
    </div>
    ${crearEvidencias(investigacion)}
    <div class="acciones">
      <p class="nota">${icono('info')}Diagnóstico de solo lectura. No se han realizado cambios en el sistema.</p>
      <button class="boton" data-exportar-resultado>${icono('documento')}Exportar informe</button>
      <button class="boton principal" data-ir="diagnostico">${icono('lupa')}Nuevo diagnóstico</button>
    </div>`;
}

/* ---------- Botones ---------- */
alPulsar('[data-exportar-resultado]', () => exportarResultado(diagnosticoAbierto));
// los botones de información explican por qué se ha puesto ese nivel
alPulsar('[data-explicar]', (boton) => {
  const { investigacion } = diagnosticoAbierto;
  mostrarAviso(
    boton.dataset.explicar === 'gravedad'
      ? investigacion.diagnosis.severity_reason
      : causaDe(investigacion).confidence_reason,
  );
});
