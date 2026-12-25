/* ============================================================
   GRÁFICAS: la línea de actividad de cada agente en Análisis
   ------------------------------------------------------------
   Son pequeñas y se dibujan desde la propia página, sin hilos.
   ============================================================ */

/* ---------- Forma de la línea ---------- */
const alturaGrafica = (agente, x) =>
  0.5 +
  0.22 * Math.sin(x * 1.1 + agente * 2) +
  0.16 * Math.sin(x * 2.3 + agente) +
  0.1 * Math.sin(x * 4.1);

/* ---------- Preparar el lienzo: tamaño correcto y en blanco ---------- */
function prepararGrafica(lienzo) {
  const ancho = lienzo.clientWidth;
  const alto = lienzo.clientHeight;
  const densidad = Math.min(devicePixelRatio || 1, 2);
  if (!ancho || !alto) return null;
  if (
    lienzo.width !== Math.round(ancho * densidad) ||
    lienzo.height !== Math.round(alto * densidad)
  ) {
    lienzo.width = Math.round(ancho * densidad);
    lienzo.height = Math.round(alto * densidad);
  }
  const g = lienzo.getContext('2d');
  g.setTransform(densidad, 0, 0, densidad, 0, 0);
  g.clearRect(0, 0, ancho, alto);
  return [g, ancho, alto];
}

/* ---------- Dibujar las gráficas de todos los agentes ---------- */
function dibujarGraficas(tiempo) {
  $$('#agentes .agente').forEach((agente, i) => {
    // solo se mueve la de los agentes que están trabajando
    const trabajando = agente.classList.contains('trabajando');
    if (trabajando || agente.momento == null) agente.momento = tiempo;
    const lienzo = agente.querySelector('canvas');
    if (!trabajando && agente.anchoDibujado === lienzo.clientWidth) return;
    const hoja = prepararGrafica(lienzo);
    if (!hoja) return;
    agente.anchoDibujado = trabajando ? 0 : lienzo.clientWidth;

    // línea
    const [g, ancho, alto] = hoja;
    g.beginPath();
    for (let k = 0; k <= 30; k++) {
      const p = k / 30;
      const altura = alturaGrafica(i, p * 6 + agente.momento * 1.6) * 0.75 + p * 0.12;
      g[k ? 'lineTo' : 'moveTo'](p * ancho, alto - altura * alto);
    }
    g.strokeStyle = '#8FCB00';
    g.lineWidth = Math.max(1, 0.22 * unidad);
    g.stroke();

    // relleno degradado debajo de la línea
    g.lineTo(ancho, alto);
    g.lineTo(0, alto);
    const relleno = g.createLinearGradient(0, 0, 0, alto);
    relleno.addColorStop(0, 'rgba(170,228,0,.4)');
    relleno.addColorStop(1, 'rgba(170,228,0,0)');
    g.fillStyle = relleno;
    g.fill();
  });
}

/* ---------- Bucle: unas 30 veces por segundo, solo en Análisis ---------- */
let tiempoGraficas = 5;
let anteriorGraficas = 0;
function pintarGraficas() {
  if ($('#analisis').classList.contains('activo')) dibujarGraficas(tiempoGraficas);
}
function bucleGraficas(ahora) {
  const desdeAnterior = ahora - anteriorGraficas;
  if (desdeAnterior > 30 && !quieto) {
    anteriorGraficas = ahora;
    tiempoGraficas += Math.min(desdeAnterior, 100) / 1000;
    pintarGraficas();
  }
  requestAnimationFrame(bucleGraficas);
}
