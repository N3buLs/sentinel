/* ============================================================
   ZIP: junta varios archivos en uno, sin librerías y sin comprimir
   ------------------------------------------------------------
   Un ZIP lleva cada archivo con una ficha delante (nombre, tamaño
   y código de control) y, al final, un índice con todas las fichas.
   Los números que se ven son las marcas que pide el formato.
   ============================================================ */

/* ---------- Código de control CRC-32: detecta si un archivo se ha estropeado ---------- */
function codigoControl(bytes) {
  let codigo = -1;
  for (const byte of bytes) {
    codigo ^= byte;
    for (let i = 0; i < 8; i++) codigo = (codigo >>> 1) ^ (codigo & 1 ? 0xedb88320 : 0);
  }
  return ~codigo >>> 0;
}

/* ---------- Un número repartido en varios bytes, del más pequeño al más grande ---------- */
const enBytes = (numero, cuantos) =>
  Array.from({ length: cuantos }, (_, i) => (numero >>> (i * 8)) & 255);
const ceros = (cuantos) => Array(cuantos).fill(0);

/* ---------- Crear el ZIP: recibe una lista de [nombre, bytes] ---------- */
function crearZip(archivos) {
  const contenido = [];
  const indice = [];
  let posicion = 0;

  for (const [nombre, bytes] of archivos) {
    const letras = [...aBytes(nombre)];
    const ficha = [
      ...enBytes(20, 2), // versión del formato
      ...ceros(6), // sin opciones, sin compresión y sin hora
      ...[33, 0], // fecha fija
      ...enBytes(codigoControl(bytes), 4),
      ...enBytes(bytes.length, 4), // tamaño comprimido (igual, no se comprime)
      ...enBytes(bytes.length, 4), // tamaño real
      ...enBytes(letras.length, 2),
      ...ceros(2),
    ];
    contenido.push(Uint8Array.from([80, 75, 3, 4, ...ficha, ...letras]), bytes);
    indice.push(
      ...[80, 75, 1, 2, 20, 0],
      ...ficha,
      ...ceros(10),
      ...enBytes(posicion, 4),
      ...letras,
    );
    posicion += 30 + letras.length + bytes.length;
  }

  const final = [
    ...[80, 75, 5, 6],
    ...ceros(4),
    ...enBytes(archivos.length, 2),
    ...enBytes(archivos.length, 2),
    ...enBytes(indice.length, 4),
    ...enBytes(posicion, 4),
    ...ceros(2),
  ];
  return new Blob([...contenido, Uint8Array.from(indice), Uint8Array.from(final)]);
}
