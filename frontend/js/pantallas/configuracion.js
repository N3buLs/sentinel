/* ============================================================
   PANTALLA: CONFIGURACIÓN
   ------------------------------------------------------------
   Los ajustes se guardan en localStorage, la memoria de la página.
   Aquí solo salen los que ya funcionan. Los de la IA, los informes
   y los agentes se añadirán cuando exista esa parte.
   ============================================================ */

/* ---------- Valores de fábrica ---------- */
const AJUSTES_INICIALES = {
  pantallaInicial: 'inicio',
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

const desplegableAjuste = (ajuste, opciones) =>
  crearDesplegable('ajuste-' + ajuste, {
    valor: ajustes[ajuste],
    opciones,
    alElegir: (valor) => {
      ajustes[ajuste] = valor;
      revisarPendientes();
    },
  });

const interruptor = (ajuste, nombre) =>
  `<button class="interruptor" role="switch" aria-checked="${ajustes[ajuste]}" data-interruptor="${ajuste}" aria-label="${nombre}"><i></i></button>`;

const valorFijo = (texto) => `<span class="valor-fijo">${texto}</span>`;

/* ---------- Las dos tarjetas ---------- */
const tarjetaGeneral = () =>
  tarjetaAjustes(0, 'engranaje', 'General', 'Pantalla inicial y efectos de la interfaz.', [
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
  tarjetaAjustes(1, 'info', 'Acerca de', 'Estado de la aplicación y repositorio.', [
    filaAjuste('cubo', 'Versión', valorFijo('En desarrollo')),
    filaAjuste('documento', 'Datos', valorFijo(leeElEquipo('conectividad') ? 'Conectividad, reales' : 'Simulados')),
    filaAjuste(
      'github',
      'Repositorio',
      `<button class="repositorio" data-repositorio>${icono('enlace-externo')}github.com/N3buLs/sentinel</button>`,
    ),
  ]);

/* ---------- Entrar en la pantalla ---------- */
const CIFRAS_CONFIGURACION = [
  ['pantalla', 'SENTINEL', 'En desarrollo'],
  ['capas', 'Agentes', 'Sistema, Eventos, Red'],
  ['lupa', 'Diagnósticos', '2 disponibles'],
  ['documento', 'Datos', leeElEquipo('conectividad') ? 'Conectividad, reales' : 'Simulados'],
];

let rehacerAjustes = true;
function mostrarConfiguracion(soloPreparar) {
  if (!soloPreparar) mostrarCifras(10, CIFRAS_CONFIGURACION);
  if (!rehacerAjustes) return;
  rehacerAjustes = false;
  $('#config').innerHTML = `
    <div class="ajustes">
      ${tarjetaGeneral()}${tarjetaAcercaDe()}
    </div>
    <div class="acciones ajustes-pie">
      <button class="boton" data-restablecer>${icono('deshacer')}Restablecer valores</button>
      <button class="boton principal" data-guardar>${icono('guardar')}Guardar cambios</button>
    </div>`;
  revisarPendientes();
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

alPulsar('[data-repositorio]', () => mostrarAviso('El repositorio todavía es privado'));
