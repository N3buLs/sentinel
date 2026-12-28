/* ============================================================
   DATOS SIMULADOS: investigaciones ya guardadas
   ------------------------------------------------------------
   Las comparten Historial e Informes. Hay dos partes:
     1. PLANTILLAS -> nueve problemas de ejemplo con sus textos
     2. REGISTROS  -> 24 investigaciones hechas con esas plantillas
   En la aplicación real saldrán de la base de datos.
   ============================================================ */

/* ---------- 1. Problemas de ejemplo ----------
   "esAnalisis" cambia el tipo de informe de Diagnóstico a Análisis */
const PLANTILLAS = {
  cpu: {
    icono: 'pantalla',
    titulo: 'Consumo excesivo de CPU',
    resumen: 'Proceso en segundo plano con alto uso del procesador.',
    impacto: 'Rendimiento',
    numEvidencias: 11,
    detalle:
      'El proceso “UpdateService.exe” está utilizando un 78 % de la CPU, lo que provoca lentitud general en el equipo.',
    resumenLargo:
      'Se ha detectado un consumo elevado de CPU (78 %) por parte del proceso UpdateService.exe, lo que provoca lentitud general en el equipo.',
    recomendaciones: [
      'Identificar el programa responsable.',
      'Comprobar si está realizando una actualización o tarea en segundo plano.',
      'Verificar si el consumo de CPU disminuye al finalizar su actividad.',
    ],
    evidencias: [
      { icono: 'pulso', texto: 'Uso de CPU: 78 % (UpdateService.exe)' },
      { icono: 'engranaje', texto: 'Proceso en ejecución: 2 h 17 min' },
      { icono: 'lista', texto: 'Servicio relacionado: UpdateService' },
    ],
  },
  memoria: {
    icono: 'ram',
    titulo: 'Uso elevado de memoria',
    resumen: 'Consumo de memoria por encima del habitual.',
    impacto: 'Rendimiento',
    numEvidencias: 9,
    detalle: 'Quedan 1,1 GB libres de 15,7 GB. El navegador ocupa 6,2 GB con 48 pestañas abiertas.',
    recomendaciones: [
      'Cerrar las pestañas y programas que no se usen.',
      'Comprobar si la memoria baja al cerrar el navegador.',
      'Repetir el diagnóstico con el equipo recién iniciado.',
    ],
    evidencias: [
      { icono: 'ram', texto: 'Memoria libre: 1,1 GB de 15,7 GB' },
      { icono: 'apps', texto: 'Navegador: 6,2 GB en 48 pestañas' },
      { icono: 'pulso', texto: 'CPU en valores normales: 14 %' },
    ],
  },
  disco: {
    icono: 'almacen',
    titulo: 'Espacio en disco bajo',
    resumen: 'La unidad principal tiene menos del 10 % disponible.',
    impacto: 'Almacenamiento',
    numEvidencias: 8,
    detalle:
      'La unidad C: tiene 38 GB libres de 476 GB, un 8 %. Windows necesita espacio para actualizarse y trabajar con normalidad.',
    recomendaciones: [
      'Revisar qué carpetas ocupan más espacio.',
      'Mover fotos y vídeos a otra unidad.',
      'Vaciar la papelera si ya no hace falta nada.',
    ],
    evidencias: [
      { icono: 'almacen', texto: 'Espacio libre en C: 38 GB (8 %)' },
      { icono: 'carpeta', texto: 'Carpeta Descargas: 96 GB' },
      { icono: 'lista', texto: 'Sin errores de disco en 7 días' },
    ],
  },
  actualizaciones: {
    icono: 'actualizar',
    titulo: 'Actualizaciones pendientes',
    resumen: 'Hay actualizaciones del sistema sin instalar.',
    impacto: 'Sistema',
    esAnalisis: true,
    numEvidencias: 7,
    detalle:
      'Windows tiene 3 actualizaciones descargadas que esperan un reinicio para terminar de instalarse.',
    recomendaciones: [
      'Guardar el trabajo abierto.',
      'Reiniciar el equipo cuando venga bien.',
      'Repetir el diagnóstico para confirmar que se han instalado.',
    ],
    evidencias: [
      { icono: 'actualizar', texto: 'Actualizaciones pendientes: 3' },
      { icono: 'cronometro', texto: 'Último reinicio: hace 19 días' },
      { icono: 'lista', texto: 'Sin errores de instalación' },
    ],
  },
  red: {
    icono: 'wifi',
    titulo: 'Conectividad de red intermitente',
    resumen: 'Pérdidas de conexión detectadas en la red.',
    impacto: 'Red',
    esAnalisis: true,
    numEvidencias: 8,
    detalle:
      'El Wi-Fi se ha desconectado 4 veces en una hora. El router responde bien cuando hay conexión.',
    recomendaciones: [
      'Acercar el equipo al router y comprobar si mejora.',
      'Probar con cable para descartar el Wi-Fi.',
      'Si continúa, reiniciar el router.',
    ],
    evidencias: [
      { icono: 'wifi', texto: 'Desconexiones: 4 en 1 hora' },
      { icono: 'pulso', texto: 'Señal del Wi-Fi: 41 %' },
      { icono: 'visto', texto: 'El router responde en 5 ms' },
    ],
  },
  dns: {
    icono: 'lupa',
    titulo: 'El servidor DNS no responde',
    resumen: 'Hay conexión, pero no se encuentran las páginas web.',
    impacto: 'Red',
    numEvidencias: 9,
    detalle:
      'El Wi-Fi y el router funcionan. El DNS configurado no contesta, y con otro distinto las páginas sí se encuentran.',
    recomendaciones: [
      'Comprobar si les ocurre lo mismo a otros equipos de la casa.',
      'Si es así, reiniciar el router.',
      'Si continúa, avisar al proveedor de internet.',
    ],
    evidencias: [
      { icono: 'lupa', texto: 'El DNS no contestó en 4 segundos' },
      { icono: 'visto', texto: 'Con otro DNS sí hay respuesta' },
      { icono: 'wifi', texto: 'El router responde en 3 ms' },
    ],
  },
  arranque: {
    icono: 'encendido',
    titulo: 'Inicio lento del equipo',
    resumen: 'El arranque tarda más de lo habitual.',
    impacto: 'Rendimiento',
    numEvidencias: 8,
    detalle:
      'El equipo tarda 1 min 48 s en estar listo. Hay 14 programas que se abren solos al iniciar sesión.',
    recomendaciones: [
      'Revisar qué programas se abren al iniciar.',
      'Dejar solo los que se usen a diario.',
      'Medir de nuevo el arranque.',
    ],
    evidencias: [
      { icono: 'cronometro', texto: 'Tiempo de arranque: 1 min 48 s' },
      { icono: 'apps', texto: 'Programas al inicio: 14' },
      { icono: 'almacen', texto: 'Disco sin errores' },
    ],
  },
  correcto: {
    icono: 'visto-circulo',
    titulo: 'La conexión funciona',
    resumen: 'No se ha encontrado ninguna avería en ese momento.',
    impacto: 'Ninguno',
    numEvidencias: 8,
    detalle:
      'El adaptador, el router, la salida a internet y el DNS funcionaban durante el análisis.',
    recomendaciones: [
      'Repetir el diagnóstico justo cuando ocurra el problema.',
      'Apuntar la hora y qué estabas haciendo.',
      'Probar con cable para comparar con el Wi-Fi.',
    ],
    evidencias: [
      { icono: 'wifi', texto: 'El router responde en 3 ms' },
      { icono: 'visto', texto: 'La salida a internet funciona' },
      { icono: 'lupa', texto: 'El DNS contesta en 18 ms' },
    ],
  },
  proveedor: {
    icono: 'aviso',
    titulo: 'Sin salida a internet',
    resumen: 'El fallo está fuera del equipo.',
    impacto: 'Red',
    numEvidencias: 8,
    detalle:
      'El equipo llega hasta el router, pero ningún destino externo responde. No se puede saber si falla la línea o el router.',
    recomendaciones: [
      'Mirar si el router tiene encendida la luz de internet.',
      'Reiniciar el router y esperar unos minutos.',
      'Si continúa, avisar al proveedor de internet.',
    ],
    evidencias: [
      { icono: 'visto', texto: 'El router responde en 3 ms' },
      { icono: 'aviso', texto: 'Dos destinos externos sin respuesta' },
      { icono: 'lista', texto: 'Servicios de red sin errores' },
    ],
  },
};

/* ---------- 2. Investigaciones, de la más nueva a la más antigua ----------
   Cada línea: [plantilla, días que hace, hora, gravedad (0 a 3), estado]
   estado: 0 = completado, 1 = con hallazgos, 2 = sin avería */
const REGISTROS = [
  ['cpu', 0, '10:24', 2, 0],
  ['memoria', 1, '16:47', 1, 0],
  ['disco', 1, '09:12', 2, 1],
  ['actualizaciones', 2, '14:30', 1, 0],
  ['red', 3, '11:05', 0, 0],
  ['dns', 4, '17:20', 2, 0],
  ['arranque', 5, '08:55', 1, 0],
  ['cpu', 6, '12:40', 2, 1],
  ['red', 7, '19:02', 1, 1],
  ['correcto', 8, '10:11', 0, 2],
  ['actualizaciones', 9, '09:30', 0, 0],
  ['memoria', 10, '15:26', 1, 0],
  ['proveedor', 12, '18:08', 2, 1],
  ['dns', 13, '11:47', 2, 0],
  ['disco', 14, '16:33', 1, 0],
  ['arranque', 16, '08:41', 0, 0],
  ['correcto', 17, '13:15', 0, 2],
  ['red', 19, '20:12', 2, 1],
  ['actualizaciones', 20, '09:04', 0, 0],
  ['memoria', 22, '12:58', 1, 0],
  ['cpu', 23, '17:36', 1, 0],
  ['proveedor', 25, '10:49', 2, 0],
  ['arranque', 27, '08:30', 0, 0],
  ['dns', 28, '19:21', 2, 0],
].map(([plantilla, hace, hora, gravedad, estado], i) => ({
  ...PLANTILLAS[plantilla],
  hace,
  hora,
  gravedad,
  estado,
  numero: 24 - i,
  duracion: '00:' + (plantilla === 'cpu' ? 12 : 11 + ((i * 7) % 9)),
}));
