/* ============================================================
   DEMOSTRACIÓN EN EL NAVEGADOR
   ------------------------------------------------------------
   En un navegador no hay Python. Para poder enseñar la página,
   este archivo manda los mismos eventos que mandaría Python,
   con los datos de ejemplos.js.
   ============================================================ */
const MS_FASE = 1300; // lo que dura cada una de las tres últimas fases

/* ---------- Empezar. Devuelve una función para cancelarlo ---------- */
function analizarEnNavegador({ texto, ejemplo }, { alRecibir, alTerminar }) {
  const { tareas, investigacion } = EJEMPLOS[ejemplo];
  const { runs, facts } = investigacion;
  const consultasDe = (agente) => runs.filter((consulta) => consulta.agent === agente);
  const relojes = [];
  const enviar = (ms, type, agent, data = {}) =>
    relojes.push(setTimeout(() => alRecibir({ type, agent, data }), ms));

  enviar(0, 'investigation.started', null, {
    tools: Object.fromEntries(
      Object.keys(tareas).map((agente) => [agente, consultasDe(agente).length]),
    ),
  });

  // los agentes trabajan a la vez, y cada uno hace sus consultas en orden
  let fin = 0;
  Object.entries(tareas).forEach(([agente, task]) => {
    enviar(0, 'agent.started', agente, { task });
    let ms = 0;
    consultasDe(agente).forEach((consulta) => {
      ms += consulta.duration_ms;
      enviar(ms, 'tool.finished', agente);
      facts
        .filter((hecho) => hecho.run_id === consulta.id)
        .forEach((fact) => enviar(ms, 'evidence.added', agente, { fact }));
    });
    enviar(ms, 'agent.finished', agente);
    fin = Math.max(fin, ms);
  });

  ['correlating', 'evaluating', 'reporting'].forEach((phase, i) =>
    enviar(fin + i * MS_FASE, 'investigation.phase', null, { phase }),
  );
  const total = fin + 3 * MS_FASE;
  enviar(total, 'investigation.finished');
  relojes.push(setTimeout(() => alTerminar({ ...investigacion, description: texto }), total));

  return () => relojes.forEach(clearTimeout);
}
