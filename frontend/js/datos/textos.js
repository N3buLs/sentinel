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
    'SENTINEL está analizando tu equipo con agentes IA especializados.',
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
   nombre: lo que sale en la lista. ahora: la frase de la barra negra */
const FASES = [
  { nombre: 'Inicializando agentes', ahora: 'Preparando los agentes que hacen falta...' },
  {
    nombre: 'Analizando componentes',
    ahora: 'Investigando la incidencia y recopilando evidencias...',
  },
  { nombre: 'Correlacionando evidencias', ahora: 'Relacionando las evidencias entre sí...' },
  { nombre: 'Identificando causa raíz', ahora: 'Evaluando las posibles causas...' },
  { nombre: 'Generando recomendación', ahora: 'Preparando el resultado...' },
];

/* ---------- Gravedad, de 0 a 3: nombre, icono y color en la escala ---------- */
const GRAVEDADES = ['Bajo', 'Moderado', 'Alto', 'Crítico'];
const ICONOS_GRAVEDAD = ['visto-circulo', 'barras', 'aviso', 'aviso'];
const COLORES_GRAVEDAD = ['#A8D400', '#C6D800', '#F9A51B', '#EE5A2C'];

/* ---------- Estado de un informe, de 0 a 2 ---------- */
const ESTADOS = ['Completado', 'Con hallazgos', 'No concluyente'];
const ICONOS_ESTADO = ['visto-circulo', 'aviso', 'info'];

/* ---------- Conclusión según lo respaldada que esté la causa: [texto, color] ---------- */
const CONCLUSIONES = {
  Total: ['Causa confirmada', '#A8E400'],
  Alto: ['Causa probable', '#F5A81C'],
  Medio: ['Causa posible', '#F5A81C'],
};
const SIN_CONCLUSION = ['No concluyente', '#8A8C92'];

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
