/* ============================================================
   TEXTOS FIJOS de la aplicación
   ============================================================ */

/* ---------- Menú lateral: [pantalla, icono, nombre] ---------- */
const MENU = [
  ['inicio', 'casa', 'Inicio'],
  ['diagnostico', 'lupa', 'Diagnóstico'],
  ['historial', 'historial', 'Historial'],
  ['informes', 'documento', 'Informes'],
  ['config', 'engranaje', 'Configuración'],
];

/* ---------- Título y frase de cada pantalla ---------- */
const CABECERAS = {
  inicio: ['INICIO', 'Resumen de tu equipo y acceso al diagnóstico.'],
  diagnostico: ['DIAGNÓSTICO', 'Analiza una incidencia y encuentra su posible causa.'],
  analisis: [
    'Investigación en curso',
    'SENTINEL está analizando tu equipo con agentes especializados.',
  ],
  resultado: ['Resultados del diagnóstico', ''],
  historial: [
    'Historial',
    'Consulta y revisa las investigaciones de diagnóstico realizadas anteriormente.',
  ],
  informes: [
    'Informes',
    'Gestiona, consulta y exporta los informes técnicos de las investigaciones.',
  ],
  config: ['Configuración', 'Ajusta el comportamiento de SENTINEL y sus componentes.'],
};

/* ---------- Fases de una investigación ----------
   clave: cómo la llama Python. nombre: lo que sale en la lista.
   ahora: la frase de la barra negra */
const FASES = [
  {
    clave: 'starting',
    nombre: 'Inicializando agentes',
    ahora: 'Preparando los agentes que hacen falta...',
  },
  {
    clave: 'collecting',
    nombre: 'Analizando componentes',
    ahora: 'Investigando la incidencia y recopilando evidencias...',
  },
  {
    clave: 'correlating',
    nombre: 'Correlacionando evidencias',
    ahora: 'Relacionando las evidencias entre sí...',
  },
  {
    clave: 'evaluating',
    nombre: 'Identificando causa raíz',
    ahora: 'Evaluando las posibles causas...',
  },
  {
    clave: 'reporting',
    nombre: 'Generando recomendación',
    ahora: 'Preparando el resultado...',
  },
];

/* ---------- Gravedad, de 0 a 3: nombre, icono y color en la escala ---------- */
const GRAVEDADES = ['Bajo', 'Moderado', 'Alto', 'Crítico'];
const ICONOS_GRAVEDAD = ['visto-circulo', 'barras', 'aviso', 'aviso'];
const COLORES_GRAVEDAD = ['#A8D400', '#C6D800', '#F9A51B', '#EE5A2C'];

/* ---------- Estado de un informe, de 0 a 2 ---------- */
const ESTADOS = ['Completado', 'Con hallazgos', 'Sin avería'];
const ICONOS_ESTADO = ['visto-circulo', 'aviso', 'info'];

/* ---------- Los cuatro niveles de respuesta, del más preciso al menos ----------
   nombre y significado: la escala de Resultado. color: la etiqueta de Inicio.
   barra y subtitulo: lo que dice la parte de arriba de Resultado */
const NIVELES = {
  1: {
    nombre: 'Causa confirmada',
    significado: 'Hay una prueba que lo demuestra',
    color: '#A8E400',
    barra: '1 problema detectado',
    subtitulo: 'Análisis completado. La causa está demostrada con una prueba.',
  },
  2: {
    nombre: 'Causa probable',
    significado: 'Lo más respaldado, sin confirmar',
    color: '#F5A81C',
    barra: '1 problema detectado',
    subtitulo: 'Análisis completado. Esta es la causa más respaldada, falta confirmarla.',
  },
  3: {
    nombre: 'Zona del fallo',
    significado: 'Se sabe dónde está, no el motivo',
    color: '#F5A81C',
    barra: 'Zona del fallo localizada',
    subtitulo: 'Análisis completado. Se sabe dónde está el fallo, pero no el motivo exacto.',
  },
  4: {
    nombre: 'Descartado',
    significado: 'Qué está bien y qué hacer ahora',
    color: '#8A8C92',
    barra: 'Sin avería en este momento',
    subtitulo: 'Análisis completado. No se ha encontrado ninguna avería en lo que se ha comprobado.',
  },
};

/* ---------- Tipos de evidencia: [icono, nombre] ---------- */
const TIPOS_EVIDENCIA = {
  metrica: ['cpu', 'Métrica'],
  proceso: ['capas', 'Proceso'],
  evento: ['lista', 'Evento'],
  configuracion: ['engranaje', 'Configuración'],
  red: ['wifi', 'Red'],
};

/* ---------- Filtro de fechas de Historial e Informes: [días, texto] ---------- */
const PERIODOS = [
  ['7', 'Últimos 7 días'],
  ['30', 'Últimos 30 días'],
  ['', 'Todas las fechas'],
];
