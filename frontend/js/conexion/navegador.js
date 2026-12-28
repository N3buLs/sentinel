/* ============================================================
   DEMOSTRACIÓN EN EL NAVEGADOR
   ------------------------------------------------------------
   En un navegador no hay Python. Para poder enseñar la página,
   este archivo manda los mismos eventos que mandaría Python,
   con los datos de ejemplos.js.
   ============================================================ */
const MS_CONSULTA = 1300; // lo que dura cada consulta
const MS_FASE = 1300; // y cada una de las tres últimas fases

/* ---------- Empezar. Devuelve una función para cancelarlo ---------- */
function analizarEnNavegador(ejemplo, alRecibir) {
  const { agentes } = EJEMPLOS[ejemplo];
  const relojes = [];
  const enviar = (ms, type, agent, data = {}) =>
    relojes.push(setTimeout(() => alRecibir({ type, agent, data }), ms));

  enviar(0, 'investigation.started', null, {
    tools: Object.fromEntries(agentes.map((a) => [a.clave, a.comprobaciones.length])),
  });

  // los agentes trabajan a la vez, y cada uno hace sus consultas en orden
  let fin = 0;
  agentes.forEach(({ clave, comprobaciones }) => {
    enviar(0, 'agent.started', clave);
    comprobaciones.forEach((_, i) => {
      enviar((i + 1) * MS_CONSULTA, 'tool.finished', clave);
      enviar((i + 1) * MS_CONSULTA, 'evidence.added', clave);
    });
    const suFin = comprobaciones.length * MS_CONSULTA;
    enviar(suFin, 'agent.finished', clave);
    fin = Math.max(fin, suFin);
  });

  ['correlating', 'evaluating', 'reporting'].forEach((phase, i) =>
    enviar(fin + i * MS_FASE, 'investigation.phase', null, { phase }),
  );
  const total = fin + 3 * MS_FASE;
  enviar(total, 'investigation.finished', null, { duration_ms: total });

  return () => relojes.forEach(clearTimeout);
}
