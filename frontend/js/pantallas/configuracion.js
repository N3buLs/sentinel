/* ============================================================
   PANTALLA: CONFIGURACIÓN
   ------------------------------------------------------------
   Los ajustes se guardan en localStorage, la memoria de la página.
   Dos funcionan ya: animaciones y fondo topográfico. Los demás
   se conectarán cuando exista la parte de Python.
   ============================================================ */

/* ---------- Valores de fábrica ---------- */
const AJUSTES_INICIALES = {
  idioma: 'es',
  pantallaInicial: 'inicio',
  actualizar: true,
  proveedor: 'ollama',
  modelo: 'llama3.2:3b',
  nivel: 'equilibrado',
  agentes: ['rendimiento', 'procesos', 'almacenamiento'],
  minutos: '15',
  tema: 'claro',
  animaciones: true,
  fondoAnimado: true,
};

/* ---------- Leer y guardar ---------- */
const CLAVE_AJUSTES = 'sentinel-ajustes';
function leerAjustes() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_AJUSTES)) || {};
  } catch {
    return {}; // si no se puede leer, se usan los de fábrica
  }
}
let ajustes = { ...AJUSTES_INICIALES, ...leerAjustes() };
let ajustesGuardados = JSON.stringify(ajustes);

// Pone en práctica los ajustes que afectan a las animaciones
function aplicarAjustes() {
  quieto = sinMovimiento || !ajustes.animaciones;
  document.documentElement.classList.toggle('sin-animaciones', !ajustes.animaciones);
  avisarMotores({ quieto, conFondo: ajustes.fondoAnimado });
  if (quieto) setTimeout(pintarGraficas, 40);
}

// El botón Guardar se resalta si hay cambios sin guardar
const revisarPendientes = () =>
  $('[data-guardar]').classList.toggle('pendiente', JSON.stringify(ajustes) !== ajustesGuardados);

/* ---------- Piezas: tarjeta, fila y tipos de control ---------- */
const filaAjuste = (nombreIcono, nombre, control) =>
  `<div class="ajuste">${icono(nombreIcono)}<b>${nombre}</b>${control}</div>`;

const tarjetaAjustes = (orden, nombreIcono, titulo, texto, filas) =>
  `<div class="tarjeta ajustes-tarjeta" style="--orden:${orden}">
    <div class="ajustes-titulo">
      <span class="${nombreIcono === 'engranaje' ? 'gira' : ''}">${icono(nombreIcono)}</span>
      <div><h2>${titulo}</h2><p>${texto}</p></div>
    </div>
    ${filas.join('')}
  </div>`;

const desplegableAjuste = (ajuste, opciones, multiple) =>
  crearDesplegable('ajuste-' + ajuste, {
    valor: ajustes[ajuste],
    opciones,
    multiple,
    alElegir: (valor) => {
      ajustes[ajuste] = valor;
      revisarPendientes();
      if (ajuste === 'proveedor' || ajuste === 'agentes') pintarEstadoAjustes();
    },
  });

const interruptor = (ajuste, nombre) =>
  `<button class="interruptor" role="switch" aria-checked="${ajustes[ajuste]}" data-interruptor="${ajuste}" aria-label="${nombre}"><i></i></button>`;

const rutaCarpeta = (ruta) =>
  `<span class="ruta"><span>${ruta}</span><button data-carpeta aria-label="Cambiar carpeta">${icono('carpeta')}</button></span>`;

const valorFijo = (texto) => `<span class="valor-fijo">${texto}</span>`;

/* ---------- Las seis tarjetas ---------- */
const tarjetaGeneral = () =>
  tarjetaAjustes(0, 'engranaje', 'General', 'Idioma, inicio y comportamiento de la aplicación.', [
    filaAjuste(
      'idioma',
      'Idioma',
      desplegableAjuste('idioma', [
        { valor: 'es', texto: 'Español' },
        { valor: 'en', texto: 'Inglés (próximamente)', desactivada: true },
      ]),
    ),
    filaAjuste(
      'iniciar-circulo',
      'Inicio de la aplicación',
      desplegableAjuste(
        'pantallaInicial',
        comoOpciones([
          ['inicio', 'Mostrar Inicio'],
          ['diagnostico', 'Mostrar Diagnóstico'],
          ['historial', 'Mostrar Historial'],
        ]),
      ),
    ),
    filaAjuste(
      'actualizar',
      'Actualizaciones automáticas',
      interruptor('actualizar', 'Actualizaciones automáticas'),
    ),
  ]);

const tarjetaIA = () =>
  tarjetaAjustes(
    1,
    'cpu',
    'Inteligencia artificial',
    'Modelo local, conexión con Ollama y recursos.',
    [
      filaAjuste(
        'cubo',
        'Proveedor',
        desplegableAjuste(
          'proveedor',
          comoOpciones([
            ['ollama', 'Ollama (local)'],
            ['ninguno', 'Sin IA (solo reglas)'],
          ]),
        ),
      ),
      filaAjuste(
        'cerebro',
        'Modelo',
        desplegableAjuste(
          'modelo',
          comoOpciones([
            ['llama3.2:3b', 'llama3.2:3b'],
            ['llama3.2:1b', 'llama3.2:1b'],
            ['qwen2.5:7b', 'qwen2.5:7b'],
          ]),
        ),
      ),
      filaAjuste('enlace', 'Estado de conexión', '<span id="estado-conexion"></span>'),
    ],
  );

const tarjetaDiagnostico = () =>
  tarjetaAjustes(2, 'capas', 'Diagnóstico', 'Parámetros de análisis y agentes de investigación.', [
    filaAjuste(
      'deslizadores',
      'Nivel de análisis',
      desplegableAjuste(
        'nivel',
        comoOpciones([
          ['rapido', 'Rápido'],
          ['equilibrado', 'Equilibrado'],
          ['completo', 'Completo'],
        ]),
      ),
    ),
    filaAjuste(
      'rayo',
      'Agentes activos',
      desplegableAjuste(
        'agentes',
        comoOpciones([
          ['rendimiento', 'Agente de rendimiento'],
          ['procesos', 'Agente de procesos'],
          ['almacenamiento', 'Agente de almacenamiento'],
          ['red', 'Agente de red'],
          ['eventos', 'Agente de eventos'],
          ['sistema', 'Agente de sistema'],
        ]),
        true,
      ),
    ),
    filaAjuste(
      'reloj',
      'Tiempo máximo de análisis',
      desplegableAjuste(
        'minutos',
        comoOpciones([
          ['5', '5 min'],
          ['15', '15 min'],
          ['30', '30 min'],
        ]),
      ),
    ),
  ]);

const tarjetaAlmacenamiento = () =>
  tarjetaAjustes(3, 'almacen', 'Almacenamiento', 'Ubicación y gestión de informes y evidencias.', [
    filaAjuste('carpeta', 'Carpeta de informes', rutaCarpeta('C:\\SENTINEL\\informes')),
    filaAjuste('carpeta', 'Carpeta de evidencias', rutaCarpeta('C:\\SENTINEL\\evidencias')),
    filaAjuste(
      'pila',
      'Espacio utilizado',
      '<span class="espacio"><span>6 MB de 50 MB<u><i></i></u></span><b>12 %</b></span>',
    ),
  ]);

const tarjetaApariencia = () =>
  tarjetaAjustes(4, 'pincel', 'Apariencia', 'Tema visual, animaciones y efectos de la interfaz.', [
    filaAjuste(
      'pantalla',
      'Tema',
      desplegableAjuste('tema', [
        { valor: 'claro', texto: 'Claro (SENTINEL)' },
        { valor: 'oscuro', texto: 'Oscuro (próximamente)', desactivada: true },
      ]),
    ),
    filaAjuste(
      'brillo',
      'Animaciones de la interfaz',
      interruptor('animaciones', 'Animaciones de la interfaz'),
    ),
    filaAjuste(
      'ondas',
      'Fondo topográfico animado',
      interruptor('fondoAnimado', 'Fondo topográfico animado'),
    ),
  ]);

const tarjetaAcercaDe = () =>
  tarjetaAjustes(5, 'info', 'Acerca de', 'Información de la aplicación, versión y licencia.', [
    filaAjuste('cubo', 'Versión', valorFijo('v1.4.0')),
    filaAjuste('escudo', 'Licencia', valorFijo('MIT')),
    filaAjuste(
      'github',
      'Repositorio',
      `<button class="repositorio" data-repositorio>${icono('enlace-externo')}github.com/N3buLs/sentinel</button>`,
    ),
  ]);

/* ---------- Entrar en la pantalla ---------- */
const textoAgentes = () =>
  ajustes.agentes.length + (ajustes.agentes.length > 1 ? ' agentes activos' : ' agente activo');
const textoIA = () =>
  ajustes.proveedor === 'ollama'
    ? '<i class="punto"></i>Ollama conectado'
    : '<i class="punto gris"></i>Sin IA: solo reglas';

const cifrasConfiguracion = () => [
  ['pantalla', 'SENTINEL', 'v1.4.0'],
  ['ia', 'IA local', textoIA()],
  ['capas', 'Diagnóstico', textoAgentes()],
  ['almacen', 'Almacenamiento', '6 MB utilizados'],
];

let rehacerAjustes = true;
function mostrarConfiguracion(soloPreparar) {
  if (!soloPreparar) mostrarCifras(10, cifrasConfiguracion());
  if (!rehacerAjustes) return;
  rehacerAjustes = false;
  $('#config').innerHTML = `
    <div class="ajustes">
      ${tarjetaGeneral()}${tarjetaIA()}${tarjetaDiagnostico()}
      ${tarjetaAlmacenamiento()}${tarjetaApariencia()}${tarjetaAcercaDe()}
    </div>
    <div class="acciones ajustes-pie">
      <button class="boton" data-restablecer>${icono('deshacer')}Restablecer valores</button>
      <button class="boton principal" data-guardar>${icono('guardar')}Guardar cambios</button>
    </div>`;
  pintarEstadoAjustes();
  revisarPendientes();
}

/* ---------- Partes que cambian al tocar la IA o los agentes ---------- */
function pintarEstadoAjustes() {
  const conIA = ajustes.proveedor === 'ollama';

  // barra negra, solo si ahora enseña las cifras de esta pantalla
  if ($('.cifras .punto')) {
    const cifras = $$('.cifras > div > span');
    cifrasConfiguracion().forEach(([, valor, texto], i) => {
      cifras[i].innerHTML = `<b>${valor}</b>${texto}`;
    });
  }

  $('#estado-conexion').innerHTML = conIA
    ? `<span class="estado estado-0">${icono('visto-circulo')}Ollama conectado</span>`
    : `<span class="estado estado-2">${icono('info')}No se usa</span>`;
  $('[data-clave=ajuste-modelo] .desplegable-boton').disabled = !conIA;
}

/* ---------- Botones ---------- */
alPulsar('[data-interruptor]', (boton) => {
  const ajuste = boton.dataset.interruptor;
  ajustes[ajuste] = !ajustes[ajuste];
  boton.setAttribute('aria-checked', ajustes[ajuste]);
  aplicarAjustes();
  revisarPendientes();
});

alPulsar('[data-restablecer]', () => {
  ajustes = { ...AJUSTES_INICIALES };
  aplicarAjustes();
  rehacerAjustes = true;
  mostrarConfiguracion();
  mostrarAviso('Valores restablecidos. Pulsa Guardar para conservarlos');
});

alPulsar('[data-guardar]', (boton) => {
  ajustesGuardados = JSON.stringify(ajustes);
  try {
    localStorage.setItem(CLAVE_AJUSTES, ajustesGuardados);
  } catch {
    // sin permiso para guardar: los ajustes duran hasta cerrar la aplicación
  }
  revisarPendientes();
  boton.classList.add('hecho');
  setTimeout(() => boton.classList.remove('hecho'), 900);
  mostrarAviso('Cambios guardados');
});

alPulsar('[data-carpeta]', () =>
  mostrarAviso('En la aplicación se abrirá el explorador para elegir la carpeta'),
);
alPulsar('[data-repositorio]', () => mostrarAviso('El repositorio todavía no está publicado'));
