/* ============================================================
   TIPOS DE PROBLEMA que se ven en Diagnóstico
   ------------------------------------------------------------
   Cada tipo tiene:
     icono, nombre, descripcion -> cómo se ve en la lista
     clave                      -> cómo lo llama Python
     componentes                -> qué partes del equipo se revisan
     real                       -> en la aplicación, Python lee el equipo
     ejemplos                   -> sus averías simuladas (scenarios/),
                                   en el orden en que salen

   Los que llevan "proximamente" se ven, pero no se pueden elegir.
   ============================================================ */
const CASOS = {
  // ---------- Disponibles ----------
  rendimiento: {
    clave: 'performance',
    icono: 'pantalla',
    nombre: 'Rendimiento',
    descripcion: 'El equipo va lento',
    componentes: [
      { icono: 'cpu', nombre: 'CPU' },
      { icono: 'ram', nombre: 'RAM' },
      { icono: 'disco', nombre: 'Disco' },
      { icono: 'engranaje', nombre: 'Procesos' },
    ],
    ejemplos: ['cpu'],
  },
  conectividad: {
    clave: 'connectivity',
    real: true,
    icono: 'wifi',
    nombre: 'Conectividad',
    descripcion: 'Problemas de red o internet',
    componentes: [
      { icono: 'wifi', nombre: 'Red' },
      { icono: 'pulso', nombre: 'Router' },
      { icono: 'lupa', nombre: 'DNS' },
      { icono: 'lista', nombre: 'Eventos' },
    ],
    ejemplos: [
      'dns', 'wifi', 'proveedor', 'correcto',
      'desactivado', 'sin_ip', 'proxy', 'lenta',
      'contradictorio', 'sin_respuesta', 'sin_permisos',
    ],
  },

  // ---------- Más adelante ----------
  aplicaciones: {
    icono: 'apps',
    nombre: 'Aplicaciones',
    descripcion: 'Se cierran, no abren o fallan',
    proximamente: true,
  },
  reinicios: {
    icono: 'encendido',
    nombre: 'Reinicios',
    descripcion: 'Se reinicia, se bloquea o no responde',
    proximamente: true,
  },
  otro: {
    icono: 'puntos',
    nombre: 'Otro',
    descripcion: 'Un problema diferente',
    proximamente: true,
  },
};
