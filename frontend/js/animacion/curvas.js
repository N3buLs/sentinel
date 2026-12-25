/* ============================================================
   CURVAS: las líneas que se mueven en los fondos
   ------------------------------------------------------------
   Dibuja tres lienzos: el menú, el fondo blanco y la barra negra.
   Son curvas de nivel, como las de un mapa de montaña: se inventa
   un terreno con senos y cosenos y se unen los puntos de igual altura.

   Esta función se ejecuta dentro de un hilo aparte (ver hilos.js),
   por eso solo puede usar lo que recibe en "estado" y no la página.
   ============================================================ */
function crearCurvas(estado) {
  const { lienzo, lima } = estado;

  /* ---------- El terreno: altura de cada punto en cada momento ---------- */
  const altura = (x, y, tiempo) =>
    Math.sin(x * 0.9 + tiempo + Math.sin(y * 0.7 - tiempo * 0.6) * 1.3) +
    Math.cos(y * 1.1 - tiempo * 0.5 + Math.sin(x * 0.6) * 1.4) +
    0.5 * Math.sin((x + y) * 0.8 + tiempo * 0.8);

  /* ---------- Trazar las curvas ("marching squares") ----------
     El lienzo se divide en celdas. En cada una se mira por qué lados pasa cada
     nivel de altura y se unen con una línea.
       escala: tamaño de las formas      niveles: cuántas curvas hay
       celda: lado de cada cuadrado      grosor: ancho de la línea
       suave y viva: los dos colores (una de cada cuatro curvas es viva) */
  let alturas = new Float32Array(0);
  function trazar(g, ancho, alto, tiempo, { escala, niveles, celda, suave, viva, grosor = 1 }) {
    const columnas = Math.ceil(ancho / celda) + 1;
    const filas = Math.ceil(alto / celda) + 1;
    const salto = 4.2 / (niveles - 1);

    // 1. Altura en cada esquina de la cuadrícula
    if (alturas.length < columnas * filas) alturas = new Float32Array(columnas * filas);
    for (let fila = 0; fila < filas; fila++)
      for (let col = 0; col < columnas; col++)
        alturas[fila * columnas + col] = altura(
          (col * celda) / escala,
          (fila * celda) / escala,
          tiempo,
        );

    // 2. Líneas que cruzan cada celda
    const curvasSuaves = new Path2D();
    const curvasVivas = new Path2D();
    for (let fila = 0; fila < filas - 1; fila++)
      for (let col = 0; col < columnas - 1; col++) {
        const k = fila * columnas + col;
        const arribaIzq = alturas[k];
        const arribaDer = alturas[k + 1];
        const abajoIzq = alturas[k + columnas];
        const abajoDer = alturas[k + columnas + 1];
        const x = col * celda;
        const y = fila * celda;

        // solo se miran los niveles que pasan por esta celda: ahorra mucho trabajo
        const minimo = Math.min(arribaIzq, arribaDer, abajoIzq, abajoDer);
        const maximo = Math.max(arribaIzq, arribaDer, abajoIzq, abajoDer);
        const primero = Math.max(0, Math.ceil((minimo + 2.1) / salto));
        const ultimo = Math.min(niveles - 1, Math.floor((maximo + 2.1) / salto));

        for (let nivel = primero; nivel <= ultimo; nivel++) {
          const cota = nivel * salto - 2.1;
          const a = arribaIzq - cota;
          const b = arribaDer - cota;
          const d = abajoIzq - cota;
          const e = abajoDer - cota;
          const camino = nivel % 4 === 1 ? curvasVivas : curvasSuaves;
          let puntos = 0;
          const punto = (px, py) => {
            puntos++ % 2 ? camino.lineTo(px, py) : camino.moveTo(px, py);
          };
          // si dos esquinas tienen signo distinto, la curva corta ese lado
          if (a * b < 0) punto(x + (celda * a) / (a - b), y);
          if (b * e < 0) punto(x + celda, y + (celda * b) / (b - e));
          if (d * e < 0) punto(x + (celda * d) / (d - e), y + celda);
          if (a * d < 0) punto(x, y + (celda * a) / (a - d));
        }
      }

    // 3. Pintar de una vez todas las líneas de cada color
    g.strokeStyle = suave;
    g.lineWidth = grosor;
    g.stroke(curvasSuaves);
    g.strokeStyle = viva;
    g.lineWidth = grosor * 1.7;
    g.stroke(curvasVivas);
  }

  /* ---------- Menú lateral: curvas lima sobre negro ---------- */
  function dibujarMenu(tiempo) {
    const hoja = lienzo('lienzo-menu', 1.25);
    if (!hoja) return;
    trazar(...hoja, tiempo * 0.11, {
      escala: 11 * estado.unidad,
      niveles: 13,
      celda: Math.max(6, estado.unidad),
      suave: lima(0.3),
      viva: lima(0.95),
    });
  }

  /* ---------- Fondo blanco: curvas grises y un reflejo lima que las recorre ---------- */
  function dibujarFondo(tiempo) {
    const hoja = lienzo('lienzo-fondo', 1);
    if (!hoja) return;
    const [g, ancho, alto] = hoja;
    const u = estado.unidad;
    trazar(g, ancho, alto, tiempo * 0.09 + 2, {
      escala: 21 * u,
      niveles: 15,
      celda: Math.max(13, 2.1 * u),
      suave: '#E9EAEE',
      viva: '#D9DBE2',
    });

    // reflejo: "source-atop" pinta solo encima de lo que ya hay, o sea, de las curvas
    g.globalCompositeOperation = 'source-atop';
    const x = (((tiempo * 0.075) % 1.5) - 0.25) * ancho;
    const reflejo = g.createLinearGradient(x - 24 * u, 0, x + 24 * u, alto * 0.5);
    reflejo.addColorStop(0, 'rgba(178,226,0,0)');
    reflejo.addColorStop(0.5, 'rgba(178,226,0,.6)');
    reflejo.addColorStop(1, 'rgba(178,226,0,0)');
    g.fillStyle = reflejo;
    g.fillRect(0, 0, ancho, alto);

    // las curvas se aclaran por la izquierda, donde está el texto
    g.globalCompositeOperation = 'destination-in';
    const mascara = g.createLinearGradient(0, 0, ancho, alto * 0.35);
    mascara.addColorStop(0.1, 'rgba(0,0,0,.33)');
    mascara.addColorStop(0.55, 'rgba(0,0,0,.7)');
    mascara.addColorStop(0.8, '#000');
    g.fillStyle = mascara;
    g.fillRect(0, 0, ancho, alto);
    g.globalCompositeOperation = 'source-over';
  }

  /* ---------- Barra negra: curvas y partículas ---------- */
  // Color que cambia de izquierda a derecha según la función "intensidad"
  function degradado(g, ancho, intensidad) {
    const color = g.createLinearGradient(0, 0, ancho, 0);
    for (let i = 0; i <= 24; i++) color.addColorStop(i / 24, lima(intensidad(i / 24)));
    return color;
  }

  // 34 puntos repartidos sin azar: [x, y, velocidad, número]
  const PARTICULAS = Array.from({ length: 34 }, (_, i) => [
    (i * 0.618) % 1,
    (i * 0.381) % 1,
    0.012 + (i % 5) * 0.006,
    i,
  ]);

  function dibujarBarra(tiempo) {
    const hoja = estado.modo && lienzo('lienzo-barra', 1.25);
    if (!hoja) return;
    const [g, ancho, alto] = hoja;
    const u = estado.unidad / 10;

    // las curvas son suaves debajo del texto y vivas en los extremos
    const intensidad = (p) =>
      estado.modo === 'resumen'
        ? 0.03 + 0.62 * Math.max(0, (p - 0.66) / 0.34) ** 1.1
        : 0.1 + 0.5 * Math.max(0, (p - 0.6) / 0.4) ** 1.2 + 0.2 * Math.max(0, (0.16 - p) / 0.16);
    trazar(g, ancho, alto, tiempo * 0.2 + 4, {
      escala: 13 * estado.unidad,
      niveles: 14,
      celda: Math.max(6, 0.9 * estado.unidad),
      suave: degradado(g, ancho, (p) => intensidad(p) * 0.6),
      viva: degradado(g, ancho, (p) => intensidad(p) * 1.7),
      grosor: Math.max(0.8, 1.1 * u),
    });

    for (const [px, py, velocidad, i] of PARTICULAS) {
      const x = (px + tiempo * velocidad) % 1;
      const y = (py + 0.05 * Math.sin(tiempo * 0.7 + i)) * alto;
      g.fillStyle = lima(0.28 + 0.22 * Math.sin(tiempo * 1.6 + i));
      g.beginPath();
      g.arc(x * ancho, y, (1.2 + (i % 3) * 0.6) * u, 0, Math.PI * 2);
      g.fill();
    }
  }

  return { dibujarMenu, dibujarFondo, dibujarBarra };
}
