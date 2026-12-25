/* ============================================================
   ICONOS de toda la aplicación
   ------------------------------------------------------------
   Cada icono es un dibujo SVG en un cuadro de 24 x 24. Se guardan
   una sola vez en la página, escondidos, y cada pantalla los usa
   por su nombre: icono('lupa') (ver utilidades.js).
   Para añadir uno nuevo basta con escribir otra línea aquí.
   ============================================================ */
const ICONOS = {
  // Menú y navegación
  casa: '<path d="M3 11 12 3l9 8M5.5 9.5V21h4.7v-6h3.6v6h4.7V9.5"/>',
  lupa: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5.5 5.5"/>',
  historial: '<path d="M3.5 9A9 9 0 1 1 3 13M3 4v5h5M12 7.5V12l3.2 2"/>',
  documento: '<path d="M5 3h9l5 5v13H5zM14 3v5h5M8.5 13h7M8.5 17h7"/>',
  engranaje:
    '<circle cx="12" cy="12" r="3.2"/><path d="m10 3-.6 2.5-1.9 1.1L5 5.9 3 9.3l1.9 1.8v1.9L3 14.7l2 3.4 2.5-.7 1.9 1.1L10 21h4l.6-2.5 1.9-1.1 2.5.7 2-3.4-1.9-1.7v-1.9L21 9.3l-2-3.4-2.5.7-1.9-1.1L14 3z"/>',
  abajo: '<path d="m6 9 6 6 6-6"/>',
  derecha: '<path d="m9 6 6 6-6 6"/>',
  izquierda: '<path d="m15 6-6 6 6 6"/>',
  'flecha-sube': '<path d="M5 19 19 5M8 5h11v11"/>',
  cerrar: '<path d="m5 5 14 14M19 5 5 19"/>',
  puntos: '<path d="M4 12h.01M12 12h.01M20 12h.01" stroke-width="4"/>',

  // Partes del equipo
  pantalla: '<path d="M3 4h18v12H3zM12 16v4M8 20.5h8"/>',
  cpu: '<path d="M6 6h12v12H6zM10 10h4v4h-4zM9 2.5V6M12 2.5V6M15 2.5V6M9 18v3.5M12 18v3.5M15 18v3.5M2.5 9H6M2.5 12H6M2.5 15H6M18 9h3.5M18 12h3.5M18 15h3.5"/>',
  ram: '<path d="M2.5 6.5h19v4a1.5 1.5 0 0 0 0 3v4h-19v-4a1.5 1.5 0 0 0 0-3zM7 10v4M10.3 10v4M13.7 10v4M17 10v4"/>',
  disco: '<path d="M6 4h12l3.5 10v6h-19v-6zM2.5 14h19M17 17.2h.5"/>',
  almacen:
    '<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13M4 10c0 1.7 3.6 3 8 3s8-1.3 8-3M4 14.3c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  wifi: '<path d="M2.5 9a14 14 0 0 1 19 0M6 12.8a9 9 0 0 1 12 0M9.3 16.3a4 4 0 0 1 5.4 0M12 19.8h.01"/>',
  capas: '<path d="m12 3 9 4.7-9 4.7-9-4.7zM3 12.2l9 4.7 9-4.7M3 16.5l9 4.7 9-4.7"/>',
  apps: '<rect x="3" y="3" width="7" height="7" rx="1.8"/><rect x="14" y="3" width="7" height="7" rx="1.8"/><rect x="3" y="14" width="7" height="7" rx="1.8"/><rect x="14" y="14" width="7" height="7" rx="1.8"/>',
  encendido: '<path d="M12 2.5v9M7 5.5a8.5 8.5 0 1 0 10 0"/>',
  pulso: '<path d="M2 12h4.5l2.5-7 5 14 3-7h5"/>',
  lista: '<path d="M3 5h18v14H3zM7 9.5h.01M10.5 9.5H17M7 14.5h.01M10.5 14.5H17"/>',

  // Estados y avisos
  visto: '<path d="m5 12.5 4.5 4.5L19 7"/>',
  'visto-circulo': '<circle cx="12" cy="12" r="9.5"/><path d="m7.8 12.3 3 3 5.5-6"/>',
  cargando: '<path d="M12 3a9 9 0 1 0 9 9"/>',
  reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  cronometro:
    '<circle cx="12" cy="13.5" r="7.5"/><path d="M9.5 2.5h5M12 2.5V6M18 6.5l1.5 1.5M12 9.5v4.2h2.5"/>',
  aviso: '<path d="M12 3.5 22 20.5H2zM12 10v5M12 17.8h.01"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.5h.01"/>',
  bombilla: '<path d="M9 17.5c0-2.5-3-4-3-8a6 6 0 0 1 12 0c0 4-3 5.5-3 8zM9.5 21h5"/>',
  escudo:
    '<path d="M12 2.5 20 5.5V12c0 5-3.5 8-8 9.5C7.5 20 4 17 4 12V5.5zM8.5 12l2.5 2.5 4.5-5"/>',
  barras: '<path d="M3 14h4v7H3zM10 9h4v12h-4zM17 3h4v18h-4z"/>',

  // Acciones
  iniciar: '<path d="M7 4.5v15l12-7.5z"/>',
  'iniciar-circulo': '<circle cx="12" cy="12" r="9.5"/><path d="M10 8v8l6-4z"/>',
  mas: '<path d="M12 4v16M4 12h16"/>',
  ojo: '<path d="M1.5 12S5.5 5 12 5s10.5 7 10.5 7-4 7-10.5 7S1.5 12 1.5 12z"/><circle cx="12" cy="12" r="3"/>',
  descargar: '<path d="M12 3v12M7 10.5l5 5 5-5M3.5 16v4.5h17V16"/>',
  compartir:
    '<circle cx="18" cy="5" r="2.8"/><circle cx="6" cy="12" r="2.8"/><circle cx="18" cy="19" r="2.8"/><path d="m8.5 10.6 7-4.2M8.5 13.4l7 4.2"/>',
  zip: '<path d="M5 3h9l5 5v13H5zM14 3v5h5M9.5 12h4l-4 5h4"/>',
  guardar: '<path d="M4 3.5h13l3.5 3.5v13.5H4zM8 3.5v5h7v-5M7.5 20.5v-7h9v7M10 17h4"/>',
  deshacer: '<path d="M4 9a8.5 8.5 0 1 1-.5 5M3.5 3.5V9H9"/>',
  actualizar:
    '<path d="M20 9a8.5 8.5 0 0 0-15-2.5L3.5 8.5M3.5 3.5v5h5M4 15a8.5 8.5 0 0 0 15 2.5l1.5-2M20.5 20.5v-5h-5"/>',
  'enlace-externo': '<path d="M10 4H4v16h16v-6M13.5 3.5h7v7M20 4l-9.5 9.5"/>',

  // Ajustes y datos
  ia: '<path d="M5 5h14v14H5zM9 1.5V5M12 1.5V5M15 1.5V5M9 19v3.5M12 19v3.5M15 19v3.5M1.5 9H5M1.5 12H5M1.5 15H5M19 9h3.5M19 12h3.5M19 15h3.5" stroke-width="1.5"/><path d="M9.3 9.5v5M12 14.5l1.5-5 1.5 5M12.5 13h2" stroke-width="1.2"/>',
  idioma:
    '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5.5 5 12.5 0 18-5-5.5-5-12.5 0-18"/>',
  cubo: '<path d="m12 2.5 8.5 4.7v9.6L12 21.5l-8.5-4.7V7.2zM3.5 7.2 12 12l8.5-4.8M12 12v9.5"/>',
  cerebro:
    '<path d="M12 4.5v15M12 5.5A3 3 0 0 0 6.5 6 3.2 3.2 0 0 0 4 10a3.3 3.3 0 0 0 .3 5A3.2 3.2 0 0 0 8 19.5a2.8 2.8 0 0 0 4-1M12 5.5a3 3 0 0 1 5.5.5A3.2 3.2 0 0 1 20 10a3.3 3.3 0 0 1-.3 5 3.2 3.2 0 0 1-3.7 4.5 2.8 2.8 0 0 1-4-1M8 10.5h1.5M14.5 13.5H16"/>',
  enlace:
    '<path d="M10 14a4.5 4.5 0 0 0 6.5.3l3-3A4.5 4.5 0 0 0 13 4.8l-1 1M14 10a4.5 4.5 0 0 0-6.5-.3l-3 3A4.5 4.5 0 0 0 11 19.2l1-1"/>',
  deslizadores:
    '<circle cx="8" cy="7" r="2.5"/><circle cx="16" cy="17" r="2.5"/><path d="M2 7h3.5M10.5 7H22M2 17h11.5M18.5 17H22"/>',
  rayo: '<path d="M13 2.5 4 14h7l-1 7.5L20 10h-7z"/>',
  pincel:
    '<path d="M9.5 13.5 19 3.5c1.5-1 3.5 1 2.3 2.5l-9 9.8zM9.3 13.5c-3.5-.3-4.8 2-4.8 4.5 0 1.5-1 2-2 2.3 4 2 9.7 1.2 9.8-4.3z"/>',
  brillo:
    '<path d="M9 6.5 11 12l5 2-5 2-2 5.5L7 16l-5-2 5-2zM18 2.5l1 3 2.7 1-2.7 1-1 3-1-3-2.7-1 2.7-1z"/>',
  ondas:
    '<path d="M2 7c3.3-3 6.7 3 10 0s6.7 3 10 0M2 12.5c3.3-3 6.7 3 10 0s6.7 3 10 0M2 18c3.3-3 6.7 3 10 0s6.7 3 10 0"/>',
  carpeta: '<path d="M2.5 5h7l2.5 3h9.5v11.5h-19z"/>',
  pila: '<path d="M4 6c0-3 16-3 16 0s-16 3-16 0M4 11c0 3 16 3 16 0M4 15.5c0 3 16 3 16 0M4 20c4 2 12 2 16 0"/>',
  github:
    '<path fill="currentColor" stroke="none" transform="translate(1.2 1.2) scale(1.35)" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/>',
  calendario: '<path d="M4 5h16v15.5H4zM4 10h16M8 2.5V7M16 2.5V7"/>',
  etiqueta: '<path d="M12.5 3.5H20.5V11.5L11 21 3 13zM16.5 7.5h.01"/>',
  informe:
    '<path fill="#fff" d="M4.5 2.5h10l5 5v14h-15z"/><path fill="#D2FB04" d="M14 2.5v5.5h5.5z"/><path d="M8.5 13h7M8.5 17h7"/>',
};

/* ---------- Guardarlos en la página, sin que se vean ---------- */
document.body.insertAdjacentHTML(
  'afterbegin',
  `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.entries(
    ICONOS,
  )
    .map(
      ([nombre, dibujo]) => `<symbol id="icono-${nombre}" viewBox="0 0 24 24">${dibujo}</symbol>`,
    )
    .join('')}</defs></svg>`,
);
