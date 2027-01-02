/* ============================================================
   PANTALLA: DIAGNÓSTICO
   Elegir el tipo de problema y describirlo antes de empezar
   ============================================================ */

/* ---------- Lista de tipos de problema ---------- */
const crearOpciones = () =>
  Object.entries(CASOS)
    .map(
      ([clave, caso], i) =>
        `<button class="opcion" role="radio" data-opcion="${clave}" style="--orden:${i}" ${caso.proximamente ? 'disabled' : ''}>
          ${icono(caso.icono)}
          <span><b>${caso.nombre}</b><small>${caso.descripcion}</small></span>
          ${caso.proximamente ? '<span class="proximamente">Próximamente</span>' : `<span class="marca">${icono('visto')}</span>`}
        </button>`,
    )
    .join('');

/* ---------- Crear la pantalla ---------- */
function crearDiagnostico() {
  $('#diagnostico').innerHTML = `
    <div class="dos-columnas">
      <div>
        <h2 id="titulo-opciones">¿Qué problema notas?</h2>
        <p class="suave">Selecciona la incidencia que mejor lo describa.</p>
        <div id="opciones" role="radiogroup" aria-labelledby="titulo-opciones">${crearOpciones()}</div>
      </div>
      <div>
        <h2>Análisis recomendado</h2>
        <p class="suave">SENTINEL selecciona automáticamente los componentes a revisar.</p>
        <div class="componentes" id="componentes"></div>
        <h2><label for="descripcion">Describe el problema</label></h2>
        <p class="suave">Cuéntanos qué está ocurriendo con el equipo.</p>
        <div class="cuadro-texto">
          <textarea id="descripcion" maxlength="300" placeholder="Ejemplo: el equipo va muy lento al abrir aplicaciones..."></textarea>
          <small id="contador">0 / 300</small>
        </div>
        <div class="campo-pagina" id="campo-pagina">
          <label for="pagina"><b>¿Falla alguna página en concreto?</b> Opcional</label>
          <input type="text" id="pagina" maxlength="300" placeholder="www.ejemplo.com" autocomplete="off" spellcheck="false">
        </div>
        <p class="nota">${icono('info')}<span id="aviso-datos"></span></p>
        <div class="acciones">
          <button class="boton" data-ir="inicio">Cancelar</button>
          <button class="boton principal mayusculas" data-ir="analisis">${icono('iniciar')}Iniciar diagnóstico</button>
        </div>
      </div>
    </div>`;
}

/* ---------- Qué se va a leer y con quién se va a contactar ---------- */
const DESTINOS = '1.1.1.1, 8.8.8.8, www.microsoft.com y www.google.com';

function mostrarQueSeLee() {
  const conRed = CASOS[casoElegido].clave === 'connectivity';
  $('#campo-pagina').hidden = !(enAplicacion && conRed);
  $('#aviso-datos').textContent = !enAplicacion
    ? 'Es una demostración: los datos no son de tu equipo.'
    : conRed
      ? `Lee tu equipo sin cambiar nada. Hará pruebas con tu router, ${DESTINOS}, y con la página que escribas.`
      : 'Lee tu equipo sin cambiar nada. Mide unos segundos: es mejor hacerlo mientras va lento.';
  if (pantallaActual === 'diagnostico') ponerSello(pantallaActual);
}

/* ---------- Elegir un tipo: marca la opción y enseña qué se va a revisar ---------- */
function elegirCaso(clave) {
  casoElegido = clave;
  $$('.opcion').forEach((opcion) =>
    opcion.setAttribute('aria-checked', opcion.dataset.opcion === clave),
  );
  $('#componentes').innerHTML = CASOS[clave].componentes
    .map(
      (componente, i) =>
        `<div class="componente" style="--orden:${i}">${icono(componente.icono)}<span class="marca">${icono('visto')}</span><b>${componente.nombre}</b></div>`,
    )
    .join('');
  mostrarQueSeRevisa();
  mostrarQueSeLee();
}

// Frase de la barra negra. Ejemplo: "Rendimiento: CPU, RAM, Disco y Procesos"
function mostrarQueSeRevisa() {
  const hueco = $('#que-se-revisa');
  if (!hueco) return;
  const { nombre, componentes } = CASOS[casoElegido];
  const nombres = componentes.map((componente) => componente.nombre);
  hueco.innerHTML = `<span>${nombre}: ${nombres.slice(0, -1).join(', ')} y ${nombres.at(-1)}</span>`;
}

/* ---------- Cuadro de texto con contador de letras ---------- */
const contarLetras = () => ($('#contador').textContent = $('#descripcion').value.length + ' / 300');

function escribirDescripcion(texto) {
  $('#descripcion').value = texto;
  contarLetras();
}

/* ---------- Entrar en la pantalla ---------- */
function mostrarDiagnostico() {
  mostrarBarra(
    'listo',
    `<h2>ESCÁNER DE DIAGNÓSTICO</h2>
    <p>Análisis inteligente y adaptado al problema detectado.</p>
    <div class="preparado">${LUZ}<span class="destacado">Listo para analizar</span><span class="que-se-revisa" id="que-se-revisa"></span></div>`,
  );
  elegirCaso(casoElegido);
}

/* ---------- Botones ---------- */
alPulsar('.opcion', (boton) => elegirCaso(boton.dataset.opcion));

function prepararDiagnostico() {
  crearDiagnostico();
  $('#descripcion').oninput = contarLetras;
}
