/* ============================================================
   MOTOR: decide cuándo se dibuja cada cosa
   ------------------------------------------------------------
   Hay dos motores en marcha a la vez, cada uno en su hilo:
     motor(false) -> las curvas (van despacio, unas 36 veces por segundo)
     motor(true)  -> el radar (gira deprisa, en cada refresco de pantalla)
   Separados no se esperan el uno al otro, y por eso no va a tirones.
   ============================================================ */
function motor(soloRadar) {
  const lienzos = {}; // los <canvas>, por nombre
  const medidas = {}; // su tamaño: [ancho, alto]

  /* ---------- Lo que necesitan saber las curvas y el radar ---------- */
  const estado = {
    unidad: 8, // cuántos píxeles mide 1rem
    anchoVentana: 1600,
    densidad: 1, // píxeles reales por cada píxel de la página
    quieto: false, // sin animaciones
    conFondo: true, // fondo topográfico animado (Configuración)
    modo: '', // aspecto de la barra: listo, analizando, terminado o resumen
    inicioModo: 0, // momento en que empezó ese aspecto
    objetivo: 0, // progreso del análisis, de 0 a 1
    paso: 0.016, // segundos desde el fotograma anterior
    lienzo: prepararLienzo,
    // color lima con la transparencia que se pida
    lima: (opacidad) => `rgba(210,251,4,${Math.max(0, Math.min(1, opacidad))})`,
  };

  /* ---------- Preparar un lienzo: tamaño correcto y en blanco ----------
     Devuelve [pincel, ancho, alto], o null si ahora no se ve.
     "willReadFrequently" hace que dibuje el procesador y no la tarjeta gráfica,
     que en algunos portátiles se saturaba y daba tirones */
  function prepararLienzo(nombre, densidadMaxima) {
    const lienzo = lienzos[nombre];
    const medida = medidas[nombre];
    if (!lienzo || !medida || !medida[0] || !medida[1]) return null;
    const [ancho, alto] = medida;
    const densidad = Math.min(estado.densidad, densidadMaxima);
    const anchoReal = Math.round(ancho * densidad);
    const altoReal = Math.round(alto * densidad);
    if (lienzo.width !== anchoReal || lienzo.height !== altoReal) {
      lienzo.width = anchoReal;
      lienzo.height = altoReal;
    }
    const g = lienzo.getContext('2d', { willReadFrequently: true });
    g.setTransform(densidad, 0, 0, densidad, 0, 0);
    g.clearRect(0, 0, ancho, alto);
    return [g, ancho, alto];
  }

  const curvas = soloRadar ? null : crearCurvas(estado);
  const radar = soloRadar ? crearRadar(estado) : null;
  const MODOS_CON_RADAR = ['listo', 'analizando', 'terminado'];

  /* ---------- Qué se dibuja ---------- */
  let tiempo = 5;
  function dibujarFondos() {
    const momento = estado.conFondo ? tiempo : 5; // con el fondo parado, siempre la misma imagen
    curvas.dibujarFondo(momento);
    curvas.dibujarMenu(momento);
  }
  const dibujarBarra = () => (soloRadar ? radar.dibujar(tiempo) : curvas.dibujarBarra(tiempo));
  function dibujarTodo() {
    dibujarBarra();
    if (!soloRadar) dibujarFondos();
  }

  /* ---------- Bucle: se repite mientras la aplicación está abierta ---------- */
  let anterior = 0;
  let turno = 0;
  let fondoParadoListo = false;
  function avanzar(ahora, desdeAnterior) {
    anterior = ahora;
    estado.paso = Math.min(desdeAnterior, 100) / 1000;
    tiempo += estado.paso;
  }
  function bucle(ahora) {
    requestAnimationFrame(bucle);
    const desdeAnterior = ahora - anterior;
    if (estado.quieto) return;

    if (soloRadar) {
      if (MODOS_CON_RADAR.includes(estado.modo)) {
        avanzar(ahora, desdeAnterior);
        dibujarBarra();
      } else anterior = ahora;
      return;
    }

    // las curvas se reparten el trabajo: una vez la barra y otra los fondos
    if (desdeAnterior < 13) return;
    avanzar(ahora, desdeAnterior);
    if (turno++ % 2) dibujarBarra();
    else if (estado.conFondo || !fondoParadoListo) {
      dibujarFondos();
      fondoParadoListo = !estado.conFondo;
    }
  }

  /* ---------- Avisos que llegan desde la página ---------- */
  function cambiarModo(modo) {
    const teniaRadar = MODOS_CON_RADAR.includes(estado.modo);
    estado.modo = modo;
    estado.inicioModo = tiempo;
    // si viene de una pantalla sin radar, aparece ya en su sitio
    if (soloRadar && !teniaRadar && MODOS_CON_RADAR.includes(modo)) radar.colocar(modo);
    dibujarBarra();
  }

  function recibir({ medidas: nuevas, modo, reiniciar, ...cambios }) {
    if (nuevas) Object.assign(medidas, nuevas);
    Object.assign(estado, cambios);
    if (reiniciar && soloRadar) radar.reiniciarProgreso();
    if (modo !== undefined) cambiarModo(modo);
    fondoParadoListo = false;
    if (estado.quieto || (nuevas && modo === undefined)) dibujarTodo();
  }

  return {
    ponerLienzo: (nombre, lienzo) => (lienzos[nombre] = lienzo),
    empezar: () => requestAnimationFrame(bucle),
    recibir,
  };
}
