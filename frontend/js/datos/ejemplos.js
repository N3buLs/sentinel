/* ============================================================
   DATOS SIMULADOS: un análisis de ejemplo por nivel de respuesta
   ------------------------------------------------------------
   Todo lo de este archivo es inventado y sirve para ver cómo
   funciona la pantalla. En la aplicación real estos datos los
   traerán los agentes desde Windows.

   Cada ejemplo tiene:
     caso      -> a qué tipo de problema pertenece (casos.js)
     agentes   -> quién investiga y qué comprueba
     resultado -> la conclusión que se enseña

   Cada comprobación de un agente es también una evidencia:
     que, resultado, origen, tipo y si llama la atención (relevante)
   Su orden es el de las consultas de scenarios/*.json.

   El resultado cambia según su nivel (los nombres, en textos.js):
     1 y 2 -> detalle, metricas, confianza y prueba
     3     -> las evidencias relevantes dicen dónde está el fallo
     4     -> sinComprobar: lo que no se ha podido mirar
   ============================================================ */

/* ---------- Los tres agentes. clave: cómo los llama Python en sus eventos ---------- */
const AGENTE_SISTEMA = { clave: 'system', nombre: 'Agente de sistema', icono: 'cpu' };
const AGENTE_EVENTOS = { clave: 'event', nombre: 'Agente de eventos', icono: 'lista' };
const AGENTE_RED = { clave: 'network', nombre: 'Agente de red', icono: 'wifi' };

/* ---------- Comprobaciones que se repiten en Conectividad ---------- */
const RED_CORRECTA = [
  {
    que: 'Adaptador de red',
    resultado: 'Wi-Fi conectado',
    origen: 'Adaptadores de red',
    tipo: 'red',
  },
  {
    que: 'Dirección IP',
    resultado: 'IP válida: 192.168.1.34',
    origen: 'Configuración IP',
    tipo: 'red',
  },
  {
    que: 'Router',
    resultado: 'El router responde en 3 ms',
    origen: 'Prueba de conexión',
    tipo: 'red',
  },
];
const SALIDA_CORRECTA = {
  que: 'Salida a internet',
  resultado: 'La conexión con el exterior funciona',
  origen: 'Prueba de conexión',
  tipo: 'red',
};
const SERVICIOS_CORRECTOS = [
  {
    ...AGENTE_EVENTOS,
    tarea: 'Leyendo eventos de los servicios de red...',
    comprobaciones: [
      {
        que: 'Errores de servicios de red',
        resultado: 'Sin errores en 24 horas',
        origen: 'Registro «Sistema»',
        tipo: 'evento',
      },
    ],
  },
  {
    ...AGENTE_SISTEMA,
    tarea: 'Revisando los servicios de red...',
    comprobaciones: [
      {
        que: 'Servicio Cliente DNS',
        resultado: 'Cliente DNS en ejecución',
        origen: 'Servicios de Windows',
        tipo: 'configuracion',
      },
      {
        que: 'Servicio Cliente DHCP',
        resultado: 'Cliente DHCP en ejecución',
        origen: 'Servicios de Windows',
        tipo: 'configuracion',
      },
    ],
  },
];

const EJEMPLOS = {
  // ---------- Nivel 1, causa confirmada: el DNS no responde ----------
  dns: {
    caso: 'conectividad',
    agentes: [
      {
        ...AGENTE_RED,
        tarea: 'Comprobando router, salida y DNS...',
        comprobaciones: [
          ...RED_CORRECTA,
          SALIDA_CORRECTA,
          {
            que: 'DNS configurado',
            resultado: 'El DNS no contestó en 4 segundos',
            origen: 'Consulta DNS',
            tipo: 'red',
            relevante: true,
          },
          {
            que: 'Otro servidor DNS',
            resultado: 'Con otro DNS sí se encuentran las páginas',
            origen: 'Consulta DNS alternativa',
            tipo: 'red',
            relevante: true,
          },
        ],
      },
      ...SERVICIOS_CORRECTOS,
    ],
    resultado: {
      nivel: 1,
      titulo: 'El servidor DNS no responde',
      resumen: 'Hay conexión, pero el equipo no puede encontrar las páginas web.',
      gravedad: 2,
      motivoGravedad: 'Alto: impide navegar, aunque el resto del equipo funciona.',
      detalle:
        'El Wi-Fi, el router y la salida a internet funcionan. El DNS configurado no contesta.',
      prueba: 'con otro servidor DNS, las páginas sí se encuentran.',
      metricas: [
        { icono: 'cronometro', nombre: 'Espera del DNS', valor: '4 s' },
        { icono: 'pulso', nombre: 'Impacto en el equipo', valor: 'Alto' },
      ],
      confianza: 'Confirmada',
      motivoConfianza: 'Confirmada: la prueba con otro servidor DNS demuestra la causa.',
      recomendaciones: [
        'Comprobar si les ocurre lo mismo a otros equipos de la casa.',
        'Si es así, reiniciar el router.',
        'Si continúa, avisar al proveedor de internet.',
      ],
      limitacion: 'No se sabe por qué el servidor DNS no responde.',
    },
  },

  // ---------- Nivel 2, causa probable: un proceso satura la CPU ----------
  cpu: {
    caso: 'rendimiento',
    agentes: [
      {
        ...AGENTE_SISTEMA,
        tarea: 'Midiendo CPU, memoria, disco y procesos...',
        comprobaciones: [
          {
            que: 'Uso de CPU',
            resultado: 'CPU al 91 % durante 10 segundos',
            origen: 'Contadores de rendimiento (CIM)',
            tipo: 'metrica',
            relevante: true,
          },
          {
            que: 'Cola del procesador',
            resultado: '14 tareas en espera',
            origen: 'Contadores de rendimiento (CIM)',
            tipo: 'metrica',
            relevante: true,
          },
          {
            que: 'Memoria disponible',
            resultado: '9,1 GB libres de 15,7 GB',
            origen: 'Memoria del sistema (CIM)',
            tipo: 'metrica',
          },
          {
            que: 'Proceso con más consumo',
            resultado: 'UpdateService.exe usa el 78 % de la CPU',
            origen: 'Lista de procesos (CIM)',
            tipo: 'proceso',
            relevante: true,
          },
          {
            que: 'Actividad del disco',
            resultado: 'Disco al 6 % de actividad',
            origen: 'Contadores de disco (CIM)',
            tipo: 'metrica',
          },
          {
            que: 'Espacio libre',
            resultado: '312 GB libres en C:',
            origen: 'Volúmenes (CIM)',
            tipo: 'metrica',
          },
        ],
      },
      {
        ...AGENTE_EVENTOS,
        tarea: 'Leyendo errores de disco y bloqueos...',
        comprobaciones: [
          {
            que: 'Errores de disco',
            resultado: 'Sin errores en 7 días',
            origen: 'Registro «Sistema»',
            tipo: 'evento',
          },
          {
            que: 'Programas bloqueados',
            resultado: 'Ninguno en 24 horas',
            origen: 'Registro «Aplicación»',
            tipo: 'evento',
          },
        ],
      },
    ],
    resultado: {
      nivel: 2,
      titulo: 'Consumo excesivo de CPU',
      resumen:
        'Un proceso en segundo plano está utilizando una cantidad elevada de recursos del procesador.',
      gravedad: 2,
      motivoGravedad: 'Alto: afecta al uso normal del equipo y sigue ocurriendo.',
      detalle:
        'El proceso «UpdateService.exe» usa el 78 % de la CPU de forma sostenida, lo que puede estar provocando la lentitud.',
      prueba: 'ver si el equipo mejora cuando ese proceso termina.',
      metricas: [
        { icono: 'cpu', nombre: 'Consumo del proceso', valor: '78 %' },
        { icono: 'pulso', nombre: 'Impacto en el equipo', valor: 'Alto' },
      ],
      confianza: 'Alta',
      motivoConfianza:
        'Alta: la CPU y la lista de procesos coinciden, y memoria y disco quedan descartados.',
      recomendaciones: [
        'Esperar unos 15 minutos: puede ser una actualización en marcha.',
        'Si continúa, reiniciar el equipo y repetir el diagnóstico.',
        'Si vuelve a ocurrir, averiguar a qué programa pertenece el proceso.',
      ],
      limitacion: 'No se sabe todavía por qué el proceso consume tanto.',
    },
  },

  // ---------- Nivel 3, zona del fallo: no hay salida a internet ----------
  proveedor: {
    caso: 'conectividad',
    agentes: [
      {
        ...AGENTE_RED,
        tarea: 'Comprobando router, salida y DNS...',
        comprobaciones: [
          ...RED_CORRECTA,
          {
            que: 'Salida a internet',
            resultado: 'El primer destino externo no responde',
            origen: 'Prueba de conexión',
            tipo: 'red',
            relevante: true,
          },
          {
            que: 'Segundo destino',
            resultado: 'Otro destino distinto tampoco responde',
            origen: 'Prueba de conexión',
            tipo: 'red',
            relevante: true,
          },
        ],
      },
      ...SERVICIOS_CORRECTOS,
    ],
    resultado: {
      nivel: 3,
      titulo: 'El fallo está fuera de tu equipo',
      resumen: 'Tu equipo llega hasta el router, pero desde ahí no hay salida a internet.',
      gravedad: 2,
      motivoGravedad: 'Alto: no hay conexión a internet.',
      recomendaciones: [
        'Mirar si el router tiene encendida la luz de internet.',
        'Reiniciar el router y esperar unos minutos.',
        'Si continúa, avisar al proveedor de internet.',
      ],
      limitacion: 'Desde el equipo no se puede saber si falla la línea o el router.',
    },
  },

  // ---------- Nivel 4, descartado: ahora todo funciona ----------
  correcto: {
    caso: 'conectividad',
    agentes: [
      {
        ...AGENTE_RED,
        tarea: 'Comprobando router, salida y DNS...',
        comprobaciones: [
          ...RED_CORRECTA,
          SALIDA_CORRECTA,
          {
            que: 'DNS configurado',
            resultado: 'El DNS contesta en 18 ms',
            origen: 'Consulta DNS',
            tipo: 'red',
          },
        ],
      },
      ...SERVICIOS_CORRECTOS,
    ],
    resultado: {
      nivel: 4,
      titulo: 'Ahora mismo la conexión funciona',
      resumen: 'Todo lo que se ha comprobado está bien. El problema no ocurre en este momento.',
      sinComprobar: [
        { que: 'El momento del fallo', motivo: 'El problema no ocurría durante el análisis.' },
        { que: 'La señal del Wi-Fi', motivo: 'SENTINEL todavía no la mide.' },
      ],
      recomendaciones: [
        'Repetir el diagnóstico justo cuando ocurra el problema.',
        'Apuntar la hora y qué estabas haciendo.',
        'Probar con cable para comparar con el Wi-Fi.',
      ],
      limitacion: 'El problema no estaba ocurriendo durante el análisis.',
    },
  },
};
