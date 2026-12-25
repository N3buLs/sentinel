/* ============================================================
   DATOS SIMULADOS: los cinco tipos de problema
   ------------------------------------------------------------
   Todo lo de este archivo es inventado y sirve para ver cómo
   funciona la pantalla. En la aplicación real estos datos los
   traerán los agentes desde Windows.

   Cada caso tiene:
     icono, nombre, descripcion -> cómo se ve en Diagnóstico
     componentes                -> qué partes del equipo se revisan
     agentes                    -> quién investiga y qué comprueba
     resultado                  -> la conclusión que se enseña

   Cada comprobación de un agente es también una evidencia:
     que, resultado, origen, tipo y si llama la atención (relevante)
   ============================================================ */
const CASOS = {
  // ---------- Rendimiento: el equipo va lento ----------
  rendimiento: {
    icono: 'pantalla',
    nombre: 'Rendimiento',
    descripcion: 'El equipo va lento',
    componentes: [
      { icono: 'cpu', nombre: 'CPU' },
      { icono: 'ram', nombre: 'RAM' },
      { icono: 'disco', nombre: 'Disco' },
      { icono: 'engranaje', nombre: 'Procesos' },
    ],
    agentes: [
      {
        nombre: 'Agente de rendimiento',
        icono: 'cpu',
        tarea: 'Analizando uso de CPU y memoria...',
        comprobaciones: [
          {
            que: 'Uso de CPU',
            resultado: 'CPU al 91 % durante 10 segundos',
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
            que: 'Cola del procesador',
            resultado: '14 tareas en espera',
            origen: 'Contadores de rendimiento (CIM)',
            tipo: 'metrica',
            relevante: true,
          },
        ],
      },
      {
        nombre: 'Agente de procesos',
        icono: 'capas',
        tarea: 'Revisando procesos y consumo...',
        comprobaciones: [
          {
            que: 'Proceso con más consumo',
            resultado: 'UpdateService.exe usa el 78 % de la CPU',
            origen: 'Lista de procesos (CIM)',
            tipo: 'proceso',
            relevante: true,
          },
          {
            que: 'Tiempo en ejecución',
            resultado: 'UpdateService.exe lleva 2 h 17 min abierto',
            origen: 'Lista de procesos (CIM)',
            tipo: 'proceso',
          },
          {
            que: 'Segundo proceso',
            resultado: 'explorer.exe usa el 3 % de la CPU',
            origen: 'Lista de procesos (CIM)',
            tipo: 'proceso',
          },
        ],
      },
      {
        nombre: 'Agente de almacenamiento',
        icono: 'disco',
        tarea: 'Verificando estado del disco...',
        comprobaciones: [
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
        nombre: 'Agente de sistema',
        icono: 'pulso',
        tarea: 'Evaluando configuración y servicios...',
        comprobaciones: [
          {
            que: 'Servicio relacionado',
            resultado: 'UpdateService arranca de forma automática',
            origen: 'Servicios de Windows',
            tipo: 'configuracion',
          },
          {
            que: 'Errores del sistema',
            resultado: 'Sin errores críticos en 24 horas',
            origen: 'Registro «Sistema»',
            tipo: 'evento',
          },
          {
            que: 'Cierres de aplicaciones',
            resultado: 'Sin cierres inesperados en 24 horas',
            origen: 'Registro «Aplicación»',
            tipo: 'evento',
          },
        ],
      },
    ],
    resultado: {
      titulo: 'Consumo excesivo de CPU',
      resumen:
        'Un proceso en segundo plano está utilizando una cantidad elevada de recursos del procesador.',
      gravedad: 2,
      motivoGravedad: 'Alto: afecta al uso normal del equipo y sigue ocurriendo.',
      detalle:
        'El proceso «UpdateService.exe» presenta un consumo sostenido del 78 % de la CPU, lo que puede estar provocando lentitud general en el sistema.',
      metricas: [
        { icono: 'cpu', nombre: 'Consumo del proceso', valor: '78 %' },
        { icono: 'pulso', nombre: 'Impacto en el equipo', valor: 'Alto' },
      ],
      respaldo: 'Alto',
      motivoRespaldo:
        'Alto: la CPU y la lista de procesos coinciden, y memoria y disco quedan descartados.',
      recomendaciones: [
        'Esperar unos 15 minutos: puede ser una actualización en marcha.',
        'Si continúa, reiniciar el equipo y repetir el diagnóstico.',
        'Si vuelve a ocurrir, averiguar a qué programa pertenece el proceso.',
      ],
      limitacion: 'No se sabe todavía por qué el proceso consume tanto.',
    },
  },

  // ---------- Aplicaciones: se cierran, no abren o fallan ----------
  aplicaciones: {
    icono: 'apps',
    nombre: 'Aplicaciones',
    descripcion: 'Se cierran, no abren o fallan',
    componentes: [
      { icono: 'apps', nombre: 'Apps' },
      { icono: 'lista', nombre: 'Eventos' },
      { icono: 'ram', nombre: 'RAM' },
      { icono: 'disco', nombre: 'Disco' },
    ],
    agentes: [
      {
        nombre: 'Agente de aplicaciones',
        icono: 'apps',
        tarea: 'Buscando cierres inesperados...',
        comprobaciones: [
          {
            que: 'Cierres registrados',
            resultado: 'Editor.exe se ha cerrado 5 veces hoy',
            origen: 'Registro «Aplicación», evento 1000',
            tipo: 'evento',
            relevante: true,
          },
          {
            que: 'Módulo del fallo',
            resultado: 'El fallo ocurre siempre en plugin_pdf.dll',
            origen: 'Registro «Aplicación», evento 1000',
            tipo: 'evento',
            relevante: true,
          },
        ],
      },
      {
        nombre: 'Agente de procesos',
        icono: 'capas',
        tarea: 'Revisando procesos bloqueados...',
        comprobaciones: [
          {
            que: 'Procesos sin respuesta',
            resultado: 'Ninguno en este momento',
            origen: 'Lista de procesos (CIM)',
            tipo: 'proceso',
          },
          {
            que: 'Copias abiertas',
            resultado: 'Una sola copia de Editor.exe',
            origen: 'Lista de procesos (CIM)',
            tipo: 'proceso',
          },
        ],
      },
      {
        nombre: 'Agente de almacenamiento',
        icono: 'disco',
        tarea: 'Verificando espacio del disco...',
        comprobaciones: [
          {
            que: 'Espacio libre',
            resultado: '312 GB libres en C:',
            origen: 'Volúmenes (CIM)',
            tipo: 'metrica',
          },
        ],
      },
      {
        nombre: 'Agente de sistema',
        icono: 'pulso',
        tarea: 'Evaluando memoria y errores...',
        comprobaciones: [
          {
            que: 'Memoria disponible',
            resultado: '8,8 GB libres',
            origen: 'Memoria del sistema (CIM)',
            tipo: 'metrica',
          },
          {
            que: 'Errores del sistema',
            resultado: 'Sin errores críticos en 24 horas',
            origen: 'Registro «Sistema»',
            tipo: 'evento',
          },
        ],
      },
    ],
    resultado: {
      titulo: 'Una extensión cierra la aplicación',
      resumen: 'El programa Editor falla siempre en el mismo componente, un complemento de PDF.',
      gravedad: 1,
      motivoGravedad: 'Moderado: solo afecta a una aplicación.',
      detalle:
        'Windows ha registrado 5 cierres de «Editor.exe» y todos apuntan a «plugin_pdf.dll». El resto del equipo funciona bien.',
      metricas: [
        { icono: 'apps', nombre: 'Cierres hoy', valor: '5' },
        { icono: 'pulso', nombre: 'Impacto en el equipo', valor: 'Bajo' },
      ],
      respaldo: 'Alto',
      motivoRespaldo: 'Alto: los cinco cierres coinciden en el mismo componente.',
      recomendaciones: [
        'Abrir el programa sin complementos y comprobar si se cierra.',
        'Si funciona, actualizar o quitar el complemento de PDF.',
        'Si se sigue cerrando, reinstalar el programa.',
      ],
      limitacion: 'No se ha probado el programa sin el complemento.',
    },
  },

  // ---------- Conectividad: problemas de red o internet ----------
  conectividad: {
    icono: 'wifi',
    nombre: 'Conectividad',
    descripcion: 'Problemas de red o internet',
    componentes: [
      { icono: 'wifi', nombre: 'Red' },
      { icono: 'pulso', nombre: 'Router' },
      { icono: 'lupa', nombre: 'DNS' },
      { icono: 'lista', nombre: 'Eventos' },
    ],
    agentes: [
      {
        nombre: 'Agente de red',
        icono: 'wifi',
        tarea: 'Comprobando adaptador y router...',
        comprobaciones: [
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
            que: 'Puerta de enlace',
            resultado: 'El router responde en 3 ms',
            origen: 'Prueba de conexión',
            tipo: 'red',
          },
        ],
      },
      {
        nombre: 'Agente de DNS',
        icono: 'lupa',
        tarea: 'Consultando los servidores DNS...',
        comprobaciones: [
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
      {
        nombre: 'Agente de eventos',
        icono: 'lista',
        tarea: 'Leyendo eventos de red...',
        comprobaciones: [
          {
            que: 'Avisos de DNS',
            resultado: '6 avisos de tiempo agotado en 1 hora',
            origen: 'Registro «Sistema»',
            tipo: 'evento',
            relevante: true,
          },
          {
            que: 'Cortes del Wi-Fi',
            resultado: 'Sin desconexiones en 24 horas',
            origen: 'Registro de WLAN',
            tipo: 'evento',
          },
        ],
      },
      {
        nombre: 'Agente de sistema',
        icono: 'pulso',
        tarea: 'Evaluando servicios de red...',
        comprobaciones: [
          {
            que: 'Servicio Cliente DNS',
            resultado: 'Cliente DNS en ejecución',
            origen: 'Servicios de Windows',
            tipo: 'configuracion',
          },
        ],
      },
    ],
    resultado: {
      titulo: 'El servidor DNS no responde',
      resumen: 'Hay conexión, pero el equipo no puede encontrar las páginas web.',
      gravedad: 2,
      motivoGravedad: 'Alto: impide navegar, aunque el resto del equipo funciona.',
      detalle:
        'El Wi-Fi y el router funcionan. El DNS configurado no contesta, y con otro distinto las páginas sí se encuentran.',
      metricas: [
        { icono: 'cronometro', nombre: 'Espera del DNS', valor: '4 s' },
        { icono: 'pulso', nombre: 'Impacto en el equipo', valor: 'Alto' },
      ],
      respaldo: 'Total',
      motivoRespaldo: 'Total: la prueba con otro servidor DNS confirma la causa.',
      recomendaciones: [
        'Comprobar si les ocurre lo mismo a otros equipos de la casa.',
        'Si es así, reiniciar el router.',
        'Si continúa, avisar al proveedor de internet.',
      ],
      limitacion: 'No se sabe si el fallo está en el router o en el proveedor.',
    },
  },

  // ---------- Reinicios: se reinicia, se bloquea o no responde ----------
  reinicios: {
    icono: 'encendido',
    nombre: 'Reinicios',
    descripcion: 'Se reinicia, se bloquea o no responde',
    componentes: [
      { icono: 'encendido', nombre: 'Apagados' },
      { icono: 'lista', nombre: 'Eventos' },
      { icono: 'disco', nombre: 'Disco' },
      { icono: 'ram', nombre: 'RAM' },
    ],
    agentes: [
      {
        nombre: 'Agente de eventos',
        icono: 'lista',
        tarea: 'Buscando apagados inesperados...',
        comprobaciones: [
          {
            que: 'Apagados inesperados',
            resultado: '3 apagados sin aviso en 7 días',
            origen: 'Registro «Sistema», evento 41',
            tipo: 'evento',
            relevante: true,
          },
          {
            que: 'Pantallazos azules',
            resultado: 'Ninguno registrado',
            origen: 'Registro «Sistema», evento 1001',
            tipo: 'evento',
          },
        ],
      },
      {
        nombre: 'Agente de almacenamiento',
        icono: 'disco',
        tarea: 'Verificando errores de disco...',
        comprobaciones: [
          {
            que: 'Errores de disco',
            resultado: 'Sin errores en 7 días',
            origen: 'Registro «Sistema»',
            tipo: 'evento',
          },
        ],
      },
      {
        nombre: 'Agente de rendimiento',
        icono: 'cpu',
        tarea: 'Analizando la carga del equipo...',
        comprobaciones: [
          {
            que: 'Uso de CPU',
            resultado: 'CPU al 11 %',
            origen: 'Contadores de rendimiento (CIM)',
            tipo: 'metrica',
          },
          {
            que: 'Memoria disponible',
            resultado: '8,2 GB libres',
            origen: 'Memoria del sistema (CIM)',
            tipo: 'metrica',
          },
        ],
      },
      {
        nombre: 'Agente de sistema',
        icono: 'pulso',
        tarea: 'Evaluando actualizaciones...',
        comprobaciones: [
          {
            que: 'Reinicios por actualización',
            resultado: 'Ninguno coincide con los apagados',
            origen: 'Registro «Sistema», evento 1074',
            tipo: 'evento',
          },
        ],
      },
    ],
    resultado: {
      titulo: 'El equipo pierde la alimentación',
      resumen: 'Se apaga de golpe, sin pantallazo azul y sin que Windows lo haya pedido.',
      gravedad: 3,
      motivoGravedad: 'Crítico: puede hacer perder datos en cualquier momento.',
      detalle:
        'Hay 3 apagados sin aviso en 7 días. No hay pantallazos ni reinicios por actualización, lo que apunta a la corriente.',
      metricas: [
        { icono: 'encendido', nombre: 'Apagados en 7 días', valor: '3' },
        { icono: 'pulso', nombre: 'Impacto en el equipo', valor: 'Crítico' },
      ],
      respaldo: 'Medio',
      motivoRespaldo: 'Medio: es un indicio. Windows no puede medir la alimentación.',
      recomendaciones: [
        'Guardar una copia de los archivos importantes.',
        'Revisar el cable, la regleta y la batería.',
        'Si continúa, llevar el equipo a revisar.',
      ],
      limitacion: 'La fuente de alimentación no se puede comprobar desde Windows.',
    },
  },

  // ---------- Otro: un problema diferente ----------
  otro: {
    icono: 'puntos',
    nombre: 'Otro',
    descripcion: 'Un problema diferente',
    componentes: [
      { icono: 'cpu', nombre: 'CPU' },
      { icono: 'ram', nombre: 'RAM' },
      { icono: 'disco', nombre: 'Disco' },
      { icono: 'lista', nombre: 'Eventos' },
    ],
    agentes: [
      {
        nombre: 'Agente de rendimiento',
        icono: 'cpu',
        tarea: 'Analizando uso de CPU y memoria...',
        comprobaciones: [
          {
            que: 'Uso de CPU',
            resultado: 'CPU al 12 %',
            origen: 'Contadores de rendimiento (CIM)',
            tipo: 'metrica',
          },
          {
            que: 'Memoria disponible',
            resultado: '8,4 GB libres',
            origen: 'Memoria del sistema (CIM)',
            tipo: 'metrica',
          },
        ],
      },
      {
        nombre: 'Agente de procesos',
        icono: 'capas',
        tarea: 'Revisando procesos y consumo...',
        comprobaciones: [
          {
            que: 'Procesos con más consumo',
            resultado: 'Ninguno supera el 5 %',
            origen: 'Lista de procesos (CIM)',
            tipo: 'proceso',
          },
        ],
      },
      {
        nombre: 'Agente de almacenamiento',
        icono: 'disco',
        tarea: 'Verificando espacio del disco...',
        comprobaciones: [
          {
            que: 'Espacio libre',
            resultado: '312 GB libres en C:',
            origen: 'Volúmenes (CIM)',
            tipo: 'metrica',
          },
        ],
      },
      {
        nombre: 'Agente de sistema',
        icono: 'pulso',
        tarea: 'Evaluando errores recientes...',
        comprobaciones: [
          {
            que: 'Errores del sistema',
            resultado: 'Sin errores críticos en 24 horas',
            origen: 'Registro «Sistema»',
            tipo: 'evento',
          },
        ],
      },
    ],
    resultado: {
      sinCausa: true,
      titulo: 'No se ha encontrado una causa clara',
      resumen: 'Lo que se ha podido comprobar está bien, pero faltan datos para descartarlo todo.',
      sinComprobar: [
        { que: 'Registro de seguridad', motivo: 'Hacen falta permisos de administrador.' },
        { que: 'El momento del fallo', motivo: 'El problema no ocurría durante el análisis.' },
      ],
      recomendaciones: [
        'Repetir el diagnóstico justo cuando ocurra el problema.',
        'Apuntar qué programas estaban abiertos.',
        'Si es muy frecuente, repetirlo a distintas horas.',
      ],
      limitacion: 'El problema no estaba ocurriendo durante el análisis.',
    },
  },
};
