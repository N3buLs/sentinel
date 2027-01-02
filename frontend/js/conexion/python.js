/* ============================================================
   CONEXIÓN CON PYTHON: pide un análisis y recibe sus eventos
   ------------------------------------------------------------
   Solo se usa en la aplicación. Python va mandando avisos
   numerados ("ha empezado el agente de red") con las funciones
   de sentinel/bridge.py.
   ============================================================ */

/* ---------- El análisis que se está siguiendo ----------
   id: el de Python. ultimo: número del último evento recibido */
let seguimiento = null;

/* ---------- Empezar. Devuelve una función para cancelarlo ----------
   alRecibir(evento): en cada aviso
   alTerminar(investigacion): al final, con todo el resultado */
function analizarConPython({ texto, tipo, pagina }, { alRecibir, alTerminar }) {
  const propio = { id: null, ultimo: 0, alRecibir, alTerminar };
  seguimiento = propio;

  const empezar = async () => {
    const { id, error } = await window.pywebview.api.start_investigation(
      texto,
      tipo,
      pagina,
      ajustes.usarIA,
    );
    // la página escrita no vale: Python dice por qué
    if (error) return fallarSeguimiento(propio, error);
    // si se ha cancelado mientras Python contestaba, se le dice que pare
    if (seguimiento !== propio) return window.pywebview.api.cancel_investigation(id);
    propio.id = id;
    await pedirEventos(propio); // los que hayan llegado antes de saber el id
  };
  empezar().catch(() => fallarSeguimiento(propio));

  return () => {
    if (seguimiento !== propio) return;
    seguimiento = null;
    if (propio.id) window.pywebview.api.cancel_investigation(propio.id);
  };
}

/* ---------- Python llama a esta función con cada evento ---------- */
function recibirEvento(evento) {
  if (!seguimiento || evento.investigation_id !== seguimiento.id) return;
  if (evento.seq === seguimiento.ultimo + 1) entregarEvento(seguimiento, evento);
  else if (evento.seq > seguimiento.ultimo) {
    // falta alguno en medio: se piden otra vez
    const actual = seguimiento;
    pedirEventos(actual).catch(() => fallarSeguimiento(actual));
  }
}

async function pedirEventos(propio) {
  const eventos = await window.pywebview.api.get_events(propio.id, propio.ultimo);
  eventos.forEach((evento) => {
    // mientras tanto puede haber llegado por el otro camino o haberse cancelado
    if (seguimiento === propio && evento.seq === propio.ultimo + 1) entregarEvento(propio, evento);
  });
}

function entregarEvento(propio, evento) {
  propio.ultimo = evento.seq;
  propio.alRecibir(evento);
  if (evento.type === 'investigation.finished')
    pedirResultado(propio).catch(() => fallarSeguimiento(propio));
}

async function pedirResultado(propio) {
  const investigacion = await window.pywebview.api.get_investigation(propio.id);
  if (seguimiento === propio) propio.alTerminar(investigacion);
}

// Si se pierde la conexión, la pantalla lo cuenta igual que un fallo del análisis
function fallarSeguimiento(propio, motivo = '') {
  if (seguimiento === propio) propio.alRecibir({ type: 'investigation.failed', data: { motivo } });
}
