/* ============================================================
   ARRANQUE: lo último que se carga. Pone todo en marcha
   ============================================================ */

/* ---------- 1. Partes fijas y botones de cada pantalla ---------- */
crearMenu();
prepararInicio();
prepararDiagnostico();
prepararAnalisis();

/* ---------- 2. Ajustes guardados y animaciones ---------- */
aplicarAjustes();
arrancarAnimacion();
if (!sinMovimiento) requestAnimationFrame(bucleGraficas);

/* ---------- 3. Primera pantalla ---------- */
mostrarPantalla();

/* ---------- 4. Preparar las demás en los ratos libres ----------
   Así, al entrar en ellas ya están creadas y no dan tirones */
setTimeout(() => {
  const pendientes = [
    () => elegirCaso(casoElegido),
    () => mostrarHistorial(true),
    () => mostrarInformes(true),
    () => mostrarConfiguracion(true),
  ];
  (function siguiente() {
    const preparar = pendientes.shift();
    if (!preparar) return;
    preparar();
    (window.requestIdleCallback || setTimeout)(siguiente);
  })();
}, 900);
