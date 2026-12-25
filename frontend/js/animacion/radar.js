/* ============================================================
   RADAR: el escáner redondo de la barra negra
   ------------------------------------------------------------
   Tiene tres aspectos, y pasa de uno a otro poco a poco:
     listo       -> haz que gira y monitor con pulso (Diagnóstico)
     analizando  -> más grande, con anillos y el progreso (Análisis)
     terminado   -> anillos partidos y una marca de visto (Resultado)

   También se ejecuta en un hilo aparte: solo usa "estado".
   ============================================================ */
function crearRadar(estado) {
  const { lienzo, lima } = estado;
  const VUELTA = Math.PI * 2;

  /* ---------- Tamaño y posición en cada aspecto ---------- */
  const RADIO = { listo: 70, analizando: 85, terminado: 53 };
  const CENTRO = { listo: 21.5, analizando: 18, terminado: 13.3 };

  // Valores que se van acercando a su destino en cada fotograma
  const actual = { radio: 70, centro: 21.5, analizando: 0, terminado: 0, progreso: 0 };

  // Coloca el radar directamente en su sitio, sin transición
  function colocar(modo) {
    actual.analizando = modo === 'analizando' ? 1 : 0;
    actual.terminado = modo === 'terminado' ? 1 : 0;
    actual.radio = RADIO[modo];
    actual.centro = CENTRO[modo];
  }

  /* ---------- Puntos que detecta el haz: [ángulo, distancia, tamaño] ---------- */
  const PUNTOS = [
    [0.6, 0.62, 1],
    [1.7, 0.8, 0.8],
    [2.9, 0.5, 0.9],
    [3.9, 0.74, 1],
    [5.2, 0.42, 0.7],
    [5.7, 0.88, 0.8],
  ];

  /* ---------- Herramientas de dibujo ----------
     Se rellenan en cada fotograma y las usan todas las partes de abajo:
     g = pincel, (x, y) = centro, R = radio, u = una décima de rem, t = tiempo */
  let g, x, y, R, u, t;
  const linea = (grosor, color) => {
    g.lineWidth = grosor * u;
    g.strokeStyle = color;
  };
  const arco = (radio, desde, hasta, grosor, color) => {
    linea(grosor, color);
    g.beginPath();
    g.arc(x, y, radio, desde, hasta);
    g.stroke();
  };
  const anillo = (radio, grosor, color) => arco(radio, 0, VUELTA, grosor, color);

  /* ---------- 1. Sombra, brillo y ondas que salen del centro ---------- */
  function dibujarBase(alto, respiracion) {
    // fondo oscuro propio, para que las curvas no ensucien el radar
    const sombra = g.createRadialGradient(x, y, R * 0.2, x, y, R * 2.1);
    sombra.addColorStop(0, 'rgba(4,6,0,.96)');
    sombra.addColorStop(0.55, 'rgba(4,6,0,.9)');
    sombra.addColorStop(1, 'rgba(4,6,0,0)');
    g.fillStyle = sombra;
    g.fillRect(x - R * 2.1, 0, R * 4.2, alto);

    const brillo = g.createRadialGradient(x, y, 0, x, y, R * 1.45);
    brillo.addColorStop(0, lima(0.2 + 0.07 * respiracion));
    brillo.addColorStop(0.7, lima(0.07));
    brillo.addColorStop(1, lima(0));
    g.fillStyle = brillo;
    g.beginPath();
    g.arc(x, y, R * 1.45, 0, VUELTA);
    g.fill();

    for (let i = 0; i < 3; i++) {
      const p = (t * (estado.modo === 'analizando' ? 0.5 : 0.28) + i / 3) % 1;
      anillo(
        R * (0.25 + p * (0.75 + 0.45 * actual.terminado)),
        1.6 * (1 - p) + 0.3,
        lima((1 - p) * 0.55),
      );
    }
  }

  /* ---------- 2. Rejilla: círculos, cruz y marcas del borde ---------- */
  function dibujarRejilla() {
    [0.36, 0.58, 0.8].forEach((r) => anillo(R * r, 1, lima(0.32)));

    linea(1, lima(0.38));
    g.beginPath();
    g.moveTo(x - R, y);
    g.lineTo(x + R, y);
    g.moveTo(x, y - R);
    g.lineTo(x, y + R);
    g.stroke();

    linea(1.2, lima(0.6));
    g.beginPath();
    for (let i = 0; i < 72; i++) {
      const a = (i * VUELTA) / 72;
      const r = i % 6 ? 0.955 : 0.9; // una marca larga cada seis
      g.moveTo(x + Math.cos(a) * R * r, y + Math.sin(a) * R * r);
      g.lineTo(x + Math.cos(a) * R, y + Math.sin(a) * R);
    }
    g.stroke();
  }

  /* ---------- 3. Haz que gira a velocidad constante, con su estela ---------- */
  function dibujarHaz() {
    const giro = t * (estado.modo === 'analizando' ? 2.9 : 1.7);
    const angulo = ((giro % VUELTA) + VUELTA) % VUELTA;
    const largoEstela = 1.5;
    const fin = largoEstela / VUELTA;

    const estela = g.createConicGradient(angulo - largoEstela, x, y);
    estela.addColorStop(0, lima(0));
    estela.addColorStop(fin * 0.45, lima(0.12));
    estela.addColorStop(fin * 0.85, lima(0.6));
    estela.addColorStop(fin * 0.999, lima(0.98));
    estela.addColorStop(fin, lima(0));
    estela.addColorStop(1, lima(0));
    g.fillStyle = estela;
    g.beginPath();
    g.arc(x, y, R, 0, VUELTA);
    g.fill();

    // la línea se pinta tres veces, de ancha a fina, para que parezca que brilla
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(angulo) * R, y + Math.sin(angulo) * R);
    linea(11, lima(0.16));
    g.stroke();
    linea(6, lima(0.32));
    g.stroke();
    linea(2.6, '#F4FFB0');
    g.stroke();

    // cada punto se enciende cuando lo toca el haz y luego se apaga
    for (const [a, distancia, tamano] of PUNTOS) {
      const desdeElHaz = ((((angulo - a) % VUELTA) + VUELTA) % VUELTA) / VUELTA;
      const brillo = 1 - desdeElHaz * 1.35;
      if (brillo <= 0) continue;
      const px = x + Math.cos(a) * R * distancia;
      const py = y + Math.sin(a) * R * distancia;
      g.fillStyle = `rgba(244,255,176,${brillo})`;
      g.beginPath();
      g.arc(px, py, (2.6 + 2 * Math.max(0, 1 - desdeElHaz * 9)) * tamano * u, 0, VUELTA);
      g.fill();
      if (desdeElHaz < 0.3) {
        linea(1.3, lima((1 - desdeElHaz / 0.3) * 0.9));
        g.beginPath();
        g.arc(px, py, (3 + desdeElHaz * 46) * u, 0, VUELTA);
        g.stroke();
      }
    }
  }

  /* ---------- 4. Analizando: anillos que giran y arco de progreso ---------- */
  function dibujarAnalisis() {
    g.save();
    g.globalAlpha = actual.analizando;
    g.shadowColor = lima(1);
    g.shadowBlur = 14 * u;
    const giro = -t * 0.8;
    [
      [0, 1.15],
      [2.25, 0.85],
      [4.1, 1.4],
    ].forEach(([inicio, largo]) => arco(R, giro + inicio, giro + inicio + largo, 7, lima(1)));
    g.shadowBlur = 0;

    // círculo de puntos
    g.setLineDash([2 * u, 5 * u]);
    arco(R * 1.24, t * 0.25, t * 0.25 + VUELTA, 2.2, lima(0.55));
    g.setLineDash([]);

    // progreso, empezando arriba
    g.shadowBlur = 10 * u;
    arco(
      R * 1.24,
      -VUELTA / 4,
      -VUELTA / 4 + VUELTA * Math.max(0.001, actual.progreso),
      4,
      lima(1),
    );
    g.restore();
  }

  /* ---------- 5. Terminado: anillos partidos y marca de visto ---------- */
  function dibujarTerminado(respiracion, segundos) {
    g.save();
    g.globalAlpha = actual.terminado;
    g.shadowColor = lima(1);
    g.shadowBlur = 16 * u;
    arco(R, t * 0.9, t * 0.9 + 2.6, 5, lima(1));
    arco(R, t * 0.9 + 3.5, t * 0.9 + 4.7, 3, lima(0.8));
    arco(R * 0.8, -t * 1.3, -t * 1.3 + 2.1, 2.6, lima(0.95));
    arco(R * 0.8, -t * 1.3 + 3, -t * 1.3 + 4.6, 2, lima(0.6));
    g.globalAlpha = actual.terminado * 0.35;
    arco(R * 1.17, -t * 0.5, -t * 0.5 + 1.7, 5, lima(1));
    arco(R * 1.17, -t * 0.5 + 3.1, -t * 0.5 + 4.5, 5, lima(1));
    g.globalAlpha = actual.terminado;

    // la marca se dibuja en dos trazos: baja y luego sube
    const trazado = estado.quieto ? 1 : Math.max(0, Math.min(1, (segundos - 0.35) / 0.45));
    const tamano = R * (0.4 + 0.03 * respiracion);
    const [p0, p1, p2] = [
      [-0.95, 0.05],
      [-0.28, 0.72],
      [1, -0.7],
    ];
    const finPrimero = 0.42;
    const hacia = (a, b, parte) =>
      g.lineTo(
        x + (a[0] + (b[0] - a[0]) * parte) * tamano,
        y + (a[1] + (b[1] - a[1]) * parte) * tamano,
      );
    g.lineCap = g.lineJoin = 'round';
    linea(7, lima(1));
    g.beginPath();
    g.moveTo(x + p0[0] * tamano, y + p0[1] * tamano);
    hacia(p0, p1, Math.min(1, trazado / finPrimero));
    if (trazado > finPrimero) hacia(p1, p2, (trazado - finPrimero) / (1 - finPrimero));
    if (trazado > 0) g.stroke();

    // onda que se escapa al terminar
    const onda = Math.max(0, (segundos - 0.5) / 1.1);
    if (segundos < 1.6 && !estado.quieto && onda > 0)
      anillo(R * (1 + onda * 1.3), 5 * (1 - onda), lima(1 - onda));
    g.restore();
  }

  /* ---------- 6. Monitor del centro, con un pulso dentro ---------- */
  function dibujarMonitor(visible) {
    g.save();
    g.globalAlpha = visible;
    const medida = R * (estado.modo === 'analizando' ? 0.33 : 0.32);
    const medioAncho = medida * 1.05;
    const medioAlto = medida * 0.72;
    const centroY = y - medida * 0.18;
    const base = centroY + medioAlto;
    g.lineCap = g.lineJoin = 'round';

    // pantalla
    linea(4.6, '#fff');
    g.fillStyle = '#050700';
    g.beginPath();
    g.roundRect(x - medioAncho, centroY - medioAlto, medioAncho * 2, medioAlto * 2, 4 * u);
    g.fill();
    g.stroke();

    // cuello y pie
    g.beginPath();
    g.moveTo(x - 4 * u, base);
    g.lineTo(x - 4 * u, base + medida * 0.38);
    g.moveTo(x + 4 * u, base);
    g.lineTo(x + 4 * u, base + medida * 0.38);
    linea(3, '#fff');
    g.stroke();
    linea(4.6, '#fff');
    g.beginPath();
    g.moveTo(x - medida * 0.55, base + medida * 0.45);
    g.lineTo(x + medida * 0.55, base + medida * 0.45);
    g.stroke();

    // pulso: una línea apagada y otra viva que la recorre
    const pulso = [
      [-0.72, 0],
      [-0.3, 0],
      [-0.12, -0.5],
      [0.12, 0.5],
      [0.3, 0],
      [0.72, 0],
    ].map(([a, b]) => [x + a * medioAncho, centroY + b * medioAlto]);
    const largo = pulso.reduce(
      (suma, p, i) => (i ? suma + Math.hypot(p[0] - pulso[i - 1][0], p[1] - pulso[i - 1][1]) : 0),
      0,
    );
    const trazarPulso = () => {
      g.beginPath();
      pulso.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0], p[1]));
      g.stroke();
    };
    linea(2.2, lima(0.35));
    trazarPulso();
    linea(2.6, lima(1));
    g.setLineDash([largo * 0.35, largo * 2]);
    g.lineDashOffset = estado.quieto ? 0 : largo * 0.35 - ((t * 0.6) % 1) * largo * 1.35;
    trazarPulso();
    g.restore();
  }

  /* ---------- 7. Esquinas blancas: se cierran sobre el objetivo y respiran ---------- */
  function dibujarEsquinas(alto, segundos) {
    const apertura = estado.quieto ? 0 : Math.max(0, 1 - segundos * 3.5);
    const medioAncho = R * 1.24 * (1 + 0.022 * Math.sin(t * 2.4) + apertura * apertura * 0.6);
    const medioAlto = Math.min(
      medioAncho * (estado.modo === 'listo' ? 0.95 : 0.88),
      alto / 2 - 13 * u,
    );
    const largo = 20 * u;
    const curva = 8 * u;
    g.lineCap = 'round';
    linea(5, `rgba(255,255,255,${1 - apertura})`);
    for (const [sx, sy] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]) {
      const ex = x + sx * medioAncho * 1.02;
      const ey = y + sy * medioAlto;
      g.beginPath();
      g.moveTo(ex, ey - sy * largo);
      g.lineTo(ex, ey - sy * curva);
      g.quadraticCurveTo(ex, ey, ex - sx * curva, ey);
      g.lineTo(ex - sx * largo, ey);
      g.stroke();
    }
  }

  /* ---------- Un fotograma completo ---------- */
  function dibujar(tiempo) {
    if (!estado.modo) return;
    const { modo, quieto, paso } = estado;

    // cada valor se acerca un poco a su destino: así los cambios son suaves
    const acercar = quieto ? 1 : 1 - Math.pow(0.91, paso * 30);
    actual.analizando += ((modo === 'analizando' ? 1 : 0) - actual.analizando) * acercar;
    actual.terminado += ((modo === 'terminado' ? 1 : 0) - actual.terminado) * acercar;
    actual.radio += ((RADIO[modo] || RADIO.listo) - actual.radio) * acercar;
    actual.centro += ((CENTRO[modo] || CENTRO.listo) - actual.centro) * acercar;
    actual.progreso +=
      (estado.objetivo - actual.progreso) * (quieto ? 1 : 1 - Math.pow(0.88, paso * 30));

    // sin radar en la barra de cifras ni en pantallas pequeñas
    if (modo === 'resumen' || estado.anchoVentana <= 760) return;
    const hoja = lienzo('lienzo-radar', 2);
    if (!hoja) return;

    const alto = hoja[2];
    const segundos = tiempo - estado.inicioModo;
    const respiracion = 0.5 + 0.5 * Math.sin(tiempo * 2);
    g = hoja[0];
    t = tiempo;
    u = estado.unidad / 10;
    x = (estado.anchoVentana <= 1130 ? 13 : actual.centro) * estado.unidad;
    y = alto / 2;
    R = actual.radio * u;

    // el orden importa: lo último queda por encima
    const visible = 1 - actual.terminado;
    dibujarBase(alto, respiracion);
    if (visible > 0.02) {
      g.globalAlpha = visible;
      dibujarRejilla();
      dibujarHaz();
      g.globalAlpha = 1;
    }
    anillo(R, 2.2, lima(0.95 - 0.5 * actual.terminado));
    if (actual.analizando > 0.02) dibujarAnalisis();
    if (actual.terminado > 0.02) dibujarTerminado(respiracion, segundos);
    if (visible > 0.02) dibujarMonitor(visible);
    dibujarEsquinas(alto, segundos);
  }

  return { dibujar, colocar, reiniciarProgreso: () => (actual.progreso = 0) };
}
