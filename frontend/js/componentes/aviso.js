/* ============================================================
   AVISO: mensaje corto que aparece abajo y se va solo
   Ejemplo: mostrarAviso('Cambios guardados')
   ============================================================ */
let relojAviso;
function mostrarAviso(mensaje) {
  const aviso = $('#aviso');
  aviso.textContent = mensaje;
  aviso.classList.add('activo');
  clearTimeout(relojAviso);
  relojAviso = setTimeout(() => aviso.classList.remove('activo'), 3600);
}
