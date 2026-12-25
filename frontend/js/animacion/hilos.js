/* ============================================================
   HILOS: pone en marcha los dos motores y habla con ellos
   ------------------------------------------------------------
   Un "worker" es un hilo aparte: aunque la página esté ocupada
   cambiando de pantalla, el dibujo no se detiene.

   Normalmente un worker se carga de un archivo, pero eso no
   funciona al abrir la página con doble clic. Por eso su código
   se forma aquí, con el texto de las funciones crearCurvas,
   crearRadar y motor.
   ============================================================ */

/* ---------- Tamaño de 1rem, que cambia con la ventana ---------- */
let unidad = 8;
function medirUnidad() {
  unidad = parseFloat(getComputedStyle(document.documentElement).fontSize);
}
addEventListener('resize', medirUnidad);
medirUnidad();

/* ---------- Medidas que necesitan los motores ---------- */
const medidaDe = (id) => {
  const lienzo = $('#' + id);
  return [lienzo.clientWidth, lienzo.clientHeight];
};
const medidasDe = (...ids) => Object.fromEntries(ids.map((id) => [id, medidaDe(id)]));
const medidasBarra = () => medidasDe('lienzo-barra', 'lienzo-radar');
const datosVentana = () => ({
  unidad,
  anchoVentana: innerWidth,
  densidad: devicePixelRatio || 1,
  medidas: medidasDe('lienzo-menu', 'lienzo-fondo', 'lienzo-barra', 'lienzo-radar'),
});

/* ---------- Enviar avisos ----------
   Si los motores aún no están listos, los avisos esperan en una cola */
let enviarAMotores = null;
let avisosEnEspera = [];
function avisarMotores(aviso) {
  if (enviarAMotores) enviarAMotores(aviso);
  else avisosEnEspera.push(aviso);
}

/* ---------- El programa que se ejecuta dentro de cada hilo ---------- */
function programaDelHilo(soloRadar) {
  const m = motor(soloRadar);
  onmessage = ({ data }) => {
    if (data.lienzos) {
      for (const nombre in data.lienzos) m.ponerLienzo(nombre, data.lienzos[nombre]);
      m.empezar();
    } else m.recibir(data);
  };
  // comprueba que puede dibujar; si falla, la página lo hará ella misma
  new OffscreenCanvas(1, 1).getContext('2d');
  postMessage('listo');
}
const codigoDelHilo = (soloRadar) =>
  [crearCurvas, crearRadar, motor, programaDelHilo].join('\n') + `\nprogramaDelHilo(${soloRadar});`;

/* ---------- Arrancar un motor ----------
   Lo intenta en un hilo. Si no se puede, dibuja desde la propia página */
function arrancarMotor(soloRadar, ids, alEstarListo) {
  let decidido = false;

  const enLaPagina = () => {
    if (decidido) return;
    decidido = true;
    const m = motor(soloRadar);
    ids.forEach((id) => m.ponerLienzo(id, $('#' + id)));
    alEstarListo((aviso) => m.recibir(aviso));
    m.empezar();
  };

  try {
    const archivo = new Blob([codigoDelHilo(soloRadar)], { type: 'text/javascript' });
    const hilo = new Worker(URL.createObjectURL(archivo));
    const espera = setTimeout(enLaPagina, 1500);
    hilo.onerror = () => {
      clearTimeout(espera);
      enLaPagina();
    };
    hilo.onmessage = () => {
      clearTimeout(espera);
      if (decidido) return;
      decidido = true;
      // los lienzos se entregan al hilo: desde ahora solo dibuja él
      const lienzos = Object.fromEntries(
        ids.map((id) => [id, $('#' + id).transferControlToOffscreen()]),
      );
      hilo.postMessage({ lienzos }, Object.values(lienzos));
      alEstarListo((aviso) => hilo.postMessage(aviso));
    };
  } catch {
    enLaPagina();
  }
}

/* ---------- Arrancar los dos y vigilar los cambios de tamaño ---------- */
function arrancarAnimacion() {
  const motores = [];
  const alEstarListo = (enviar) => {
    motores.push(enviar);
    if (motores.length < 2) return;
    enviarAMotores = (aviso) => motores.forEach((enviar) => enviar(aviso));
    enviarAMotores({ ...datosVentana(), quieto, conFondo: ajustes.fondoAnimado });
    avisosEnEspera.forEach(enviarAMotores);
    avisosEnEspera = [];
  };
  arrancarMotor(false, ['lienzo-menu', 'lienzo-fondo', 'lienzo-barra'], alEstarListo);
  arrancarMotor(true, ['lienzo-radar'], alEstarListo);

  new ResizeObserver(() => avisarMotores(datosVentana())).observe($('#lienzo-fondo'));
  new ResizeObserver(() => avisarMotores({ medidas: medidasBarra() })).observe($('#barra-negra'));
}
