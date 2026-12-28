/* ============================================================
   PDF: crea el archivo a mano, sin librerías
   ------------------------------------------------------------
   Un PDF es texto con una lista de "objetos" numerados (páginas,
   letras, contenido) y al final un índice que dice en qué byte
   empieza cada uno. Eso es justo lo que se escribe aquí.
   ============================================================ */

// Convierte texto en bytes, uno por letra
const aBytes = (texto) => Uint8Array.from(texto, (letra) => letra.charCodeAt(0) & 255);

/* ---------- 1. Preparar las líneas ----------
   Cada línea: { texto, tamano, negrita, espacio (hueco por encima) } */
function lineasPdf(registro, soloResumen) {
  const lineas = [];

  // parte los textos largos para que quepan en el ancho de la hoja
  const escribir = (texto, tamano, negrita, espacio) => {
    const letrasPorLinea = Math.floor(880 / tamano);
    let actual = '';
    for (const palabra of texto.split(' ')) {
      if ((actual + ' ' + palabra).length > letrasPorLinea) {
        lineas.push({ texto: actual, tamano, negrita, espacio });
        espacio = 0;
        actual = palabra;
      } else actual = actual ? actual + ' ' + palabra : palabra;
    }
    lineas.push({ texto: actual, tamano, negrita, espacio });
  };

  escribir('SENTINEL  ' + idInforme(registro), 20, true, 0);
  escribir(registro.titulo, 14, true, 8);
  escribir(textoOrigen(registro.real) + '.', 10, false, 4);
  apartadosInforme(registro, soloResumen).forEach(([titulo, textos]) => {
    escribir(titulo, 13, true, 14);
    textos.forEach((texto) => escribir((textos.length > 1 ? '- ' : '') + texto, 11, false, 3));
  });
  return lineas;
}

/* ---------- 2. Repartir las líneas en páginas ---------- */
// Cambia las letras que un PDF sencillo no entiende y protege los paréntesis
const textoPdf = (texto) =>
  texto
    .replace(/[“”]/g, '"')
    .replace(/[^\x20-\xff]/g, '-')
    .replace(/[\\()]/g, '\\$&');

function paginasPdf(lineas) {
  const paginas = [];
  let altura = 0; // en un PDF, la altura se cuenta desde abajo
  let pagina = '';
  for (const { texto, tamano, negrita, espacio } of lineas) {
    if (altura < 60) {
      if (pagina) paginas.push(pagina);
      pagina = '';
      altura = 790;
    }
    altura -= espacio + tamano * 1.35;
    pagina += `BT /F${negrita ? 2 : 1} ${tamano} Tf 50 ${altura.toFixed(1)} Td (${textoPdf(texto)}) Tj ET\n`;
  }
  paginas.push(pagina);
  return paginas;
}

/* ---------- 3. Montar el archivo ---------- */
function crearPdf(registro, soloResumen) {
  const paginas = paginasPdf(lineasPdf(registro, soloResumen));

  // objetos 1 a 4: inicio, lista de páginas y los dos tipos de letra
  const objetos = [
    '<</Type/Catalog/Pages 2 0 R>>',
    `<</Type/Pages/Count ${paginas.length}/Kids[${paginas.map((_, i) => 5 + i * 2 + ' 0 R').join(' ')}]>>`,
    '<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>',
    '<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>',
  ];
  // después, dos objetos por página: la hoja y lo que lleva escrito
  paginas.forEach((contenido, i) =>
    objetos.push(
      `<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</F1 3 0 R/F2 4 0 R>>>>/Contents ${6 + i * 2} 0 R>>`,
      `<</Length ${contenido.length}>>stream\n${contenido}endstream`,
    ),
  );

  let archivo = '%PDF-1.4\n';
  const posiciones = objetos.map((objeto, i) => {
    const posicion = archivo.length;
    archivo += `${i + 1} 0 obj\n${objeto}\nendobj\n`;
    return posicion;
  });

  // índice final con la posición de cada objeto
  const inicioIndice = archivo.length;
  const indice = posiciones.map((p) => String(p).padStart(10, '0') + ' 00000 n \n').join('');
  archivo += `xref\n0 ${objetos.length + 1}\n0000000000 65535 f \n${indice}`;
  archivo += `trailer<</Size ${objetos.length + 1}/Root 1 0 R>>\nstartxref\n${inicioIndice}\n%%EOF`;
  return aBytes(archivo);
}
