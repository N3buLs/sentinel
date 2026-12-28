/* ============================================================
   VENTANA: botones de minimizar, maximizar y cerrar
   ------------------------------------------------------------
   Solo aparecen en la aplicación de Windows. En un navegador no
   hacen falta, porque ya tiene los suyos.
   ============================================================ */

/* ---------- ¿Es la aplicación o un navegador? ----------
   chrome.webview solo existe dentro de una ventana de escritorio */
const enAplicacion = Boolean(window.chrome && window.chrome.webview);
document.documentElement.classList.toggle('en-aplicacion', enAplicacion);

/* ---------- Pulsar un botón: se lo pide a Python (sentinel/bridge.py) ---------- */
alPulsar('[data-ventana]', (boton) => {
  const api = window.pywebview && window.pywebview.api;
  if (api) api[boton.dataset.ventana]();
});

/* ---------- Python avisa de que se ha maximizado o restaurado ---------- */
function marcarMaximizada(maximizada) {
  document.documentElement.classList.toggle('maximizada', maximizada);
  $('#boton-maximizar').setAttribute('aria-label', maximizada ? 'Restaurar' : 'Maximizar');
}

/* ---------- Al bajar por la página, sale la franja que tapa el contenido tras los botones ---------- */
$('#zona-scroll').addEventListener(
  'scroll',
  () => $('.franja').classList.toggle('visible', $('#zona-scroll').scrollTop > 8),
  { passive: true },
);
