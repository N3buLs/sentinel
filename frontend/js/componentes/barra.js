/* ============================================================
   BARRA NEGRA: la franja que hay debajo del título
   ------------------------------------------------------------
   Modos:
     listo, analizando, terminado -> con radar
     resumen                      -> cifras de Historial, Informes
                                     y Configuración
     ''                           -> oculta (Inicio)
   ============================================================ */

/* ---------- Cambiar el modo y el contenido ---------- */
function mostrarBarra(modo, contenido = '', lateral = '') {
  $('#barra-negra').className = modo ? 'activo ' + modo : '';
  if (modo) $('#barra-texto').innerHTML = contenido;
  $('#barra-lateral').hidden = !lateral;
  $('#barra-lateral').innerHTML = lateral;
  avisarMotores({ modo, medidas: medidasBarra() });
}

/* ---------- Un dato pequeño con icono: tiempo, fases, evidencias ---------- */
const datoBarra = (nombreIcono, nombre, valor, id) =>
  `<div>${icono(nombreIcono)}<span>${nombre}<b ${id ? `id="${id}"` : ''}>${valor}</b></span></div>`;

/* ---------- Cifras: lista de [icono, valor, texto] y alto de la barra en rem ---------- */
function mostrarCifras(alto, cifras) {
  $('#barra-negra').style.setProperty('--alto', alto + 'rem');
  mostrarBarra(
    'resumen',
    `<div class="cifras">${cifras
      .map(
        ([nombreIcono, valor, texto], i) =>
          `<div style="--orden:${i}">${icono(nombreIcono)}<span><b>${valor}</b>${texto}</span></div>`,
      )
      .join('')}</div>`,
  );
  if (quieto) return;

  // los números suben desde cero
  $$('.cifras b').forEach((cifra) => {
    const valor = +cifra.textContent;
    if (valor)
      animarNumero(
        0,
        valor,
        900,
        (n) => (cifra.textContent = n),
        () => cifra.isConnected,
      );
  });
}
