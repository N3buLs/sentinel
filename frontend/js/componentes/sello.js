/* ============================================================
   SELLO: dice si lo que se ve es real o simulado
   ------------------------------------------------------------
   Está arriba a la derecha en todas las pantallas. Nunca se
   enseñan datos simulados sin decirlo.
   ============================================================ */

/* ---------- ¿Se lee el equipo de verdad? ----------
   Solo en la aplicación, y solo en los tipos marcados como "real" en casos.js */
const leeElEquipo = (caso) => enAplicacion && Boolean(CASOS[caso].real);

const esReal = (investigacion) => investigacion.source === 'real';
const textoOrigen = (real) => (real ? 'Datos reales' : 'Datos simulados');

/* ---------- Qué se enseña en cada pantalla: true si todo es real ---------- */
const ORIGEN = {
  diagnostico: () => leeElEquipo(casoElegido),
  analisis: () => leeElEquipo(casoElegido),
  resultado: () => esReal(diagnosticoAbierto.investigacion),
};

function ponerSello(pantalla) {
  const real = ORIGEN[pantalla] ? ORIGEN[pantalla]() : false;
  // en estas listas hay ejemplos y también lo que se ha analizado de verdad
  const mezcla = ['historial', 'informes'].includes(pantalla) && REGISTROS.some((r) => r.real);
  $('#sello').textContent = mezcla ? 'Incluye datos simulados' : textoOrigen(real);
  $('#sello').hidden = pantalla === 'config'; // aquí no se enseñan datos de ningún equipo
  $('#sello').classList.toggle('real', real);
}
