/* ============================================================
   EXPORTAR: convierte una investigación en un archivo
   Formatos: Markdown (desde Resultado), HTML, PDF y ZIP
   ============================================================ */

/* ---------- Apartados de un informe: lista de [título, textos] ----------
   Los usan el HTML y el PDF, así los dos dicen lo mismo */
function apartadosInforme(registro, soloResumen) {
  const apartados = [
    ['Resumen', [resumenLargo(registro)]],
    ['Gravedad', [`${GRAVEDADES[registro.gravedad]}. Impacto: ${registro.impacto}.`]],
  ];
  if (soloResumen) return apartados;
  return [
    ...apartados,
    ['Evidencias destacadas', registro.evidencias.map((evidencia) => evidencia.texto)],
    ['Recomendaciones', registro.recomendaciones],
    ['Datos del informe', datosInforme(registro).map((dato) => dato.join(': '))],
  ];
}

/* ---------- HTML ---------- */
function crearHtml(registro) {
  const apartados = apartadosInforme(registro).map(([titulo, textos]) => {
    const contenido =
      textos.length > 1
        ? `<ul>${textos.map((texto) => `<li>${escapar(texto)}</li>`).join('')}</ul>`
        : `<p>${escapar(textos[0])}</p>`;
    return `<h2>${titulo}</h2>${contenido}`;
  });
  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>${idInforme(registro)}</title>
<style>
  body { font: 16px/1.55 Consolas, monospace; max-width: 760px; margin: 40px auto; padding: 0 20px; }
  h1 { background: #000; color: #D2FB04; padding: 18px 22px; border-radius: 12px; }
  h2 { border-left: 6px solid #D2FB04; padding-left: 12px; font-size: 19px; }
</style>
</head>
<body>
<h1>${idInforme(registro)}</h1>
<p><b>${escapar(registro.titulo)}</b></p>
<p>${textoOrigen(registro.real)}.</p>
${apartados.join('\n')}
</body>
</html>`;
}

/* ---------- Copiar un resumen para compartirlo ---------- */
async function compartirInforme(registro) {
  const texto = `${idInforme(registro)}: ${registro.titulo}. ${resumenLargo(registro)} Gravedad: ${GRAVEDADES[registro.gravedad]}. (${textoOrigen(registro.real)})`;
  try {
    await navigator.clipboard.writeText(texto);
    mostrarAviso('Resumen copiado. Pégalo donde quieras compartirlo');
  } catch {
    mostrarAviso('No se ha podido copiar el resumen');
  }
}

/* ---------- Exportar desde Historial e Informes ----------
   formato: html, pdf, corto (PDF solo con el resumen), zip o compartir */
function exportarInforme(registro, formato) {
  if (formato === 'compartir') return compartirInforme(registro);

  const id = idInforme(registro);
  let contenido, nombre;
  let real = registro.real;
  if (formato === 'html') {
    contenido = new Blob([crearHtml(registro)], { type: 'text/html' });
    nombre = id + '.html';
  } else if (formato === 'zip') {
    // el ZIP lleva los informes marcados o, si no hay ninguno, el que se está viendo
    const { marcados } = estadoInformes;
    const elegidos = marcados.size ? REGISTROS.filter((r) => marcados.has(r.numero)) : [registro];
    contenido = crearZip(
      elegidos.flatMap((r) => [
        [idInforme(r) + '.html', new TextEncoder().encode(crearHtml(r))],
        [idInforme(r) + '.pdf', crearPdf(r)],
      ]),
    );
    real = elegidos.every((r) => r.real);
    nombre = elegidos.length > 1 ? `sentinel-${elegidos.length}-informes.zip` : id + '.zip';
  } else {
    const corto = formato === 'corto';
    contenido = new Blob([crearPdf(registro, corto)], { type: 'application/pdf' });
    nombre = id + (corto ? '-resumen' : '') + '.pdf';
  }
  descargar(contenido, nombre);
  mostrarAviso(`${nombre} exportado${real ? '' : ' (con datos simulados)'}`);
}

/* ---------- Exportar desde Resultado, en Markdown ---------- */
function exportarResultado({ investigacion, fecha }) {
  const { description, facts, limitations, diagnosis, ai } = investigacion;
  const nivel = nivelDe(investigacion);
  const causa = causaDe(investigacion);
  const apartados = [
    ['Problema', [description]],
    ['Conclusión', [diagnosis.title + '. ' + diagnosis.summary]],
    ['Nivel de respuesta', [`${nivel} de 4. ${NIVELES[nivel].nombre}.`]],
    // solo hay confianza cuando se propone una causa
    ...(causa ? [['Nivel de confianza', [causa.confidence_reason]]] : []),
    ['Evidencias', facts.map(({ label, text }) => label + ': ' + text)],
    ['Recomendaciones', diagnosis.next_steps],
    ['Limitaciones', limitations.map(({ subject, reason }) => subject + ': ' + reason)],
    // el texto de la IA va al final y con su nombre
    ...(ai?.explanation ? [[`Explicación de la IA local (${ai.model})`, [ai.explanation]]] : []),
  ].map(([titulo, textos]) => {
    const contenido = textos.length > 1 ? textos.map((t) => '- ' + t).join('\n') : textos[0];
    return `## ${titulo}\n\n${contenido}`;
  });
  const markdown = `# Informe de diagnóstico SENTINEL\n\n> ${textoOrigen(esReal(investigacion))}. ${fecha}\n\n${apartados.join('\n\n')}\n`;
  descargar(new Blob([markdown], { type: 'text/markdown' }), 'informe-sentinel.md');
  mostrarAviso(`Informe exportado${esReal(investigacion) ? '' : ' (con datos simulados)'}`);
}
