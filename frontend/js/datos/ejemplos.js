/* ============================================================
   DATOS SIMULADOS para el navegador. NO EDITAR A MANO
   ------------------------------------------------------------
   Este archivo lo crea Python con los escenarios de scenarios/:
     python -m sentinel.web_demo

   Cada ejemplo tiene:
     tareas       -> lo que dice cada agente mientras trabaja
     investigacion -> lo mismo que devuelve get_investigation
   ============================================================ */
const EJEMPLOS = {
  "correcto": {
    "tareas": {
      "network": "Comprobando router, salida y DNS...",
      "event": "Leyendo eventos de los servicios de red...",
      "system": "Revisando los servicios de red..."
    },
    "investigacion": {
      "id": "correcto",
      "description": "Ejemplo",
      "incident_type": "connectivity",
      "status": "completed",
      "mode": "rules",
      "source": "simulated",
      "started_at": "2026-12-28T10:24:00Z",
      "finished_at": "2026-12-28T10:24:09.300000Z",
      "runs": [
        {
          "id": "R1",
          "tool": "net.adapters",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 900
        },
        {
          "id": "R2",
          "tool": "net.ip_config",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00.900000Z",
          "duration_ms": 1000
        },
        {
          "id": "R3",
          "tool": "net.ping_gateway",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:01.900000Z",
          "duration_ms": 1100
        },
        {
          "id": "R4",
          "tool": "net.test_tcp",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:03Z",
          "duration_ms": 1300
        },
        {
          "id": "R5",
          "tool": "net.resolve_dns",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:04.300000Z",
          "duration_ms": 1100
        },
        {
          "id": "R6",
          "tool": "event.service_errors",
          "agent": "event",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 2400
        },
        {
          "id": "R7",
          "tool": "service.detail",
          "agent": "system",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 1500
        },
        {
          "id": "R8",
          "tool": "service.detail",
          "agent": "system",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:01.500000Z",
          "duration_ms": 1300
        }
      ],
      "facts": [
        {
          "id": "F1",
          "kind": "net.adapter",
          "subject": "Wi-Fi",
          "data": {
            "connected": true
          },
          "category": "network",
          "label": "Adaptador de red",
          "text": "Wi-Fi conectado",
          "read_from": "Adaptadores de red",
          "relevant": false,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:00.900000Z",
          "occurred_at": null
        },
        {
          "id": "F2",
          "kind": "net.ip_address",
          "subject": "Wi-Fi",
          "data": {
            "address": "192.168.1.34",
            "gateway": "192.168.1.1"
          },
          "category": "network",
          "label": "Dirección IP",
          "text": "IP válida: 192.168.1.34",
          "read_from": "Configuración IP",
          "relevant": false,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:01.900000Z",
          "occurred_at": null
        },
        {
          "id": "F3",
          "kind": "net.gateway_ping",
          "subject": "192.168.1.1",
          "data": {
            "replied": true,
            "latency_ms": 3
          },
          "category": "network",
          "label": "Router",
          "text": "El router responde en 3 ms",
          "read_from": "Prueba de conexión",
          "relevant": false,
          "run_id": "R3",
          "observed_at": "2026-12-28T10:24:03Z",
          "occurred_at": null
        },
        {
          "id": "F4",
          "kind": "net.tcp_connection",
          "subject": "Destino externo",
          "data": {
            "connected": true
          },
          "category": "network",
          "label": "Salida a internet",
          "text": "La conexión con el exterior funciona",
          "read_from": "Prueba de conexión",
          "relevant": false,
          "run_id": "R4",
          "observed_at": "2026-12-28T10:24:04.300000Z",
          "occurred_at": null
        },
        {
          "id": "F5",
          "kind": "dns.resolution",
          "subject": "DNS configurado",
          "data": {
            "resolved": true,
            "latency_ms": 18
          },
          "category": "network",
          "label": "DNS configurado",
          "text": "El DNS contesta en 18 ms",
          "read_from": "Consulta DNS",
          "relevant": false,
          "run_id": "R5",
          "observed_at": "2026-12-28T10:24:05.400000Z",
          "occurred_at": null
        },
        {
          "id": "F6",
          "kind": "event.service_error",
          "subject": "Servicios de red",
          "data": {
            "count": 0,
            "hours": 24
          },
          "category": "event",
          "label": "Errores de servicios de red",
          "text": "Sin errores en 24 horas",
          "read_from": "Registro «Sistema»",
          "relevant": false,
          "run_id": "R6",
          "observed_at": "2026-12-28T10:24:02.400000Z",
          "occurred_at": null
        },
        {
          "id": "F7",
          "kind": "service.state",
          "subject": "Dnscache",
          "data": {
            "running": true
          },
          "category": "configuration",
          "label": "Servicio Cliente DNS",
          "text": "Cliente DNS en ejecución",
          "read_from": "Servicios de Windows",
          "relevant": false,
          "run_id": "R7",
          "observed_at": "2026-12-28T10:24:01.500000Z",
          "occurred_at": null
        },
        {
          "id": "F8",
          "kind": "service.state",
          "subject": "Dhcp",
          "data": {
            "running": true
          },
          "category": "configuration",
          "label": "Servicio Cliente DHCP",
          "text": "Cliente DHCP en ejecución",
          "read_from": "Servicios de Windows",
          "relevant": false,
          "run_id": "R8",
          "observed_at": "2026-12-28T10:24:02.800000Z",
          "occurred_at": null
        }
      ],
      "hypotheses": [],
      "pending_checks": [],
      "limitations": [
        {
          "subject": "El momento del fallo",
          "reason": "El problema no ocurría durante el análisis.",
          "run_id": null
        },
        {
          "subject": "La estabilidad de la conexión",
          "reason": "Haría falta medirla durante más tiempo.",
          "run_id": null
        }
      ],
      "diagnosis": {
        "level": "ruled_out",
        "title": "Ahora mismo la conexión funciona",
        "summary": "Todo lo que se ha comprobado está bien. El problema no ocurre en este momento.",
        "next_steps": [
          "Repetir el diagnóstico justo cuando ocurra el problema.",
          "Apuntar la hora y qué estabas haciendo.",
          "Probar con cable para comparar con el Wi-Fi."
        ],
        "ruled_out": [
          "F1",
          "F2",
          "F3",
          "F4",
          "F5",
          "F6",
          "F7",
          "F8"
        ],
        "severity": null,
        "severity_reason": null,
        "fault_area": null,
        "hypothesis_ids": [],
        "detail": null,
        "proof": null,
        "metrics": []
      }
    }
  },
  "cpu": {
    "tareas": {
      "system": "Midiendo CPU, memoria, disco y procesos...",
      "event": "Leyendo errores de disco y bloqueos..."
    },
    "investigacion": {
      "id": "cpu",
      "description": "Ejemplo",
      "incident_type": "performance",
      "status": "completed",
      "mode": "rules",
      "source": "simulated",
      "started_at": "2026-12-28T10:24:00Z",
      "finished_at": "2026-12-28T10:24:12.100000Z",
      "runs": [
        {
          "id": "R1",
          "tool": "system.cpu_memory",
          "agent": "system",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 4100
        },
        {
          "id": "R2",
          "tool": "system.top_processes",
          "agent": "system",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:04.100000Z",
          "duration_ms": 1900
        },
        {
          "id": "R3",
          "tool": "system.disk_activity",
          "agent": "system",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:06Z",
          "duration_ms": 1300
        },
        {
          "id": "R4",
          "tool": "system.disk_space",
          "agent": "system",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:07.300000Z",
          "duration_ms": 900
        },
        {
          "id": "R5",
          "tool": "event.disk_errors",
          "agent": "event",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 2300
        },
        {
          "id": "R6",
          "tool": "event.app_hangs",
          "agent": "event",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:02.300000Z",
          "duration_ms": 1700
        }
      ],
      "facts": [
        {
          "id": "F1",
          "kind": "cpu.usage",
          "subject": "CPU",
          "data": {
            "percent": 91,
            "seconds": 10
          },
          "category": "metric",
          "label": "Uso de CPU",
          "text": "CPU al 91 % durante 10 segundos",
          "read_from": "Contadores de rendimiento (CIM)",
          "relevant": true,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:04.100000Z",
          "occurred_at": null
        },
        {
          "id": "F2",
          "kind": "cpu.queue",
          "subject": "CPU",
          "data": {
            "waiting": 14
          },
          "category": "metric",
          "label": "Cola del procesador",
          "text": "14 tareas en espera",
          "read_from": "Contadores de rendimiento (CIM)",
          "relevant": true,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:04.100000Z",
          "occurred_at": null
        },
        {
          "id": "F3",
          "kind": "memory.available",
          "subject": "RAM",
          "data": {
            "free_gb": 9.1,
            "total_gb": 15.7
          },
          "category": "metric",
          "label": "Memoria disponible",
          "text": "9,1 GB libres de 15,7 GB",
          "read_from": "Memoria del sistema (CIM)",
          "relevant": false,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:04.100000Z",
          "occurred_at": null
        },
        {
          "id": "F4",
          "kind": "process.usage",
          "subject": "UpdateService.exe",
          "data": {
            "cpu_percent": 78
          },
          "category": "process",
          "label": "Proceso con más consumo",
          "text": "UpdateService.exe usa el 78 % de la CPU",
          "read_from": "Lista de procesos (CIM)",
          "relevant": true,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:06Z",
          "occurred_at": null
        },
        {
          "id": "F5",
          "kind": "disk.activity",
          "subject": "C:",
          "data": {
            "busy_percent": 6
          },
          "category": "metric",
          "label": "Actividad del disco",
          "text": "Disco al 6 % de actividad",
          "read_from": "Contadores de disco (CIM)",
          "relevant": false,
          "run_id": "R3",
          "observed_at": "2026-12-28T10:24:07.300000Z",
          "occurred_at": null
        },
        {
          "id": "F6",
          "kind": "disk.space",
          "subject": "C:",
          "data": {
            "free_gb": 312
          },
          "category": "metric",
          "label": "Espacio libre",
          "text": "312 GB libres en C:",
          "read_from": "Volúmenes (CIM)",
          "relevant": false,
          "run_id": "R4",
          "observed_at": "2026-12-28T10:24:08.200000Z",
          "occurred_at": null
        },
        {
          "id": "F7",
          "kind": "event.disk_error",
          "subject": "Discos",
          "data": {
            "count": 0,
            "days": 7
          },
          "category": "event",
          "label": "Errores de disco",
          "text": "Sin errores en 7 días",
          "read_from": "Registro «Sistema»",
          "relevant": false,
          "run_id": "R5",
          "observed_at": "2026-12-28T10:24:02.300000Z",
          "occurred_at": null
        },
        {
          "id": "F8",
          "kind": "event.app_hang",
          "subject": "Programas",
          "data": {
            "count": 0,
            "hours": 24
          },
          "category": "event",
          "label": "Programas bloqueados",
          "text": "Ninguno en 24 horas",
          "read_from": "Registro «Aplicación»",
          "relevant": false,
          "run_id": "R6",
          "observed_at": "2026-12-28T10:24:04Z",
          "occurred_at": null
        }
      ],
      "hypotheses": [
        {
          "id": "H1",
          "title": "Un proceso satura la CPU",
          "origin": "rule",
          "status": "supported",
          "confidence": "high",
          "confidence_reason": "Alta: la CPU y la lista de procesos coinciden, y memoria y disco quedan descartados.",
          "links": [
            {
              "fact_id": "F1",
              "relation": "supports",
              "strength": "strong",
              "rule_id": "R01",
              "explanation": "La CPU está por encima del 85 %."
            },
            {
              "fact_id": "F2",
              "relation": "supports",
              "strength": "strong",
              "rule_id": "R01",
              "explanation": "Hay tareas esperando a la CPU."
            },
            {
              "fact_id": "F4",
              "relation": "supports",
              "strength": "strong",
              "rule_id": "R02",
              "explanation": "Un solo proceso usa más de la mitad de la CPU."
            }
          ]
        }
      ],
      "pending_checks": [
        {
          "hypothesis_id": "H1",
          "description": "ver si el equipo mejora cuando ese proceso termina.",
          "tool": null
        }
      ],
      "limitations": [
        {
          "subject": "El motivo del consumo",
          "reason": "No se sabe todavía por qué el proceso consume tanto.",
          "run_id": null
        }
      ],
      "diagnosis": {
        "level": "probable_cause",
        "title": "Consumo excesivo de CPU",
        "summary": "Un proceso en segundo plano está utilizando una cantidad elevada de recursos del procesador.",
        "next_steps": [
          "Esperar unos 15 minutos: puede ser una actualización en marcha.",
          "Si continúa, reiniciar el equipo y repetir el diagnóstico.",
          "Si vuelve a ocurrir, averiguar a qué programa pertenece el proceso."
        ],
        "ruled_out": [
          "F3",
          "F5",
          "F6",
          "F7",
          "F8"
        ],
        "severity": "high",
        "severity_reason": "Alto: afecta al uso normal del equipo y sigue ocurriendo.",
        "fault_area": null,
        "hypothesis_ids": [
          "H1"
        ],
        "detail": "El proceso «UpdateService.exe» usa el 78 % de la CPU de forma sostenida, lo que puede estar provocando la lentitud.",
        "proof": null,
        "metrics": [
          {
            "kind": "cpu",
            "name": "Consumo del proceso",
            "value": "78 %"
          },
          {
            "kind": "impact",
            "name": "Impacto en el equipo",
            "value": "Alto"
          }
        ]
      }
    }
  },
  "dns": {
    "tareas": {
      "network": "Comprobando router, salida y DNS...",
      "event": "Leyendo eventos de los servicios de red...",
      "system": "Revisando los servicios de red..."
    },
    "investigacion": {
      "id": "dns",
      "description": "Ejemplo",
      "incident_type": "connectivity",
      "status": "completed",
      "mode": "rules",
      "source": "simulated",
      "started_at": "2026-12-28T10:24:00Z",
      "finished_at": "2026-12-28T10:24:11.400000Z",
      "runs": [
        {
          "id": "R1",
          "tool": "net.adapters",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 900
        },
        {
          "id": "R2",
          "tool": "net.ip_config",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00.900000Z",
          "duration_ms": 1000
        },
        {
          "id": "R3",
          "tool": "net.ping_gateway",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:01.900000Z",
          "duration_ms": 1100
        },
        {
          "id": "R4",
          "tool": "net.test_tcp",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:03Z",
          "duration_ms": 1300
        },
        {
          "id": "R5",
          "tool": "net.resolve_dns",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:04.300000Z",
          "duration_ms": 2300
        },
        {
          "id": "R6",
          "tool": "net.resolve_dns",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:06.600000Z",
          "duration_ms": 900
        },
        {
          "id": "R7",
          "tool": "event.service_errors",
          "agent": "event",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 2400
        },
        {
          "id": "R8",
          "tool": "service.detail",
          "agent": "system",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 1500
        },
        {
          "id": "R9",
          "tool": "service.detail",
          "agent": "system",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:01.500000Z",
          "duration_ms": 1300
        }
      ],
      "facts": [
        {
          "id": "F1",
          "kind": "net.adapter",
          "subject": "Wi-Fi",
          "data": {
            "connected": true
          },
          "category": "network",
          "label": "Adaptador de red",
          "text": "Wi-Fi conectado",
          "read_from": "Adaptadores de red",
          "relevant": false,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:00.900000Z",
          "occurred_at": null
        },
        {
          "id": "F2",
          "kind": "net.ip_address",
          "subject": "Wi-Fi",
          "data": {
            "address": "192.168.1.34",
            "gateway": "192.168.1.1"
          },
          "category": "network",
          "label": "Dirección IP",
          "text": "IP válida: 192.168.1.34",
          "read_from": "Configuración IP",
          "relevant": false,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:01.900000Z",
          "occurred_at": null
        },
        {
          "id": "F3",
          "kind": "net.gateway_ping",
          "subject": "192.168.1.1",
          "data": {
            "replied": true,
            "latency_ms": 3
          },
          "category": "network",
          "label": "Router",
          "text": "El router responde en 3 ms",
          "read_from": "Prueba de conexión",
          "relevant": false,
          "run_id": "R3",
          "observed_at": "2026-12-28T10:24:03Z",
          "occurred_at": null
        },
        {
          "id": "F4",
          "kind": "net.tcp_connection",
          "subject": "Destino externo",
          "data": {
            "connected": true
          },
          "category": "network",
          "label": "Salida a internet",
          "text": "La conexión con el exterior funciona",
          "read_from": "Prueba de conexión",
          "relevant": false,
          "run_id": "R4",
          "observed_at": "2026-12-28T10:24:04.300000Z",
          "occurred_at": null
        },
        {
          "id": "F5",
          "kind": "dns.resolution",
          "subject": "DNS configurado",
          "data": {
            "resolved": false,
            "waited_ms": 4000
          },
          "category": "network",
          "label": "DNS configurado",
          "text": "El DNS no contestó en 4 segundos",
          "read_from": "Consulta DNS",
          "relevant": true,
          "run_id": "R5",
          "observed_at": "2026-12-28T10:24:06.600000Z",
          "occurred_at": null
        },
        {
          "id": "F6",
          "kind": "dns.resolution",
          "subject": "DNS público",
          "data": {
            "resolved": true
          },
          "category": "network",
          "label": "Otro servidor DNS",
          "text": "Con otro DNS sí se encuentran las páginas",
          "read_from": "Consulta DNS alternativa",
          "relevant": true,
          "run_id": "R6",
          "observed_at": "2026-12-28T10:24:07.500000Z",
          "occurred_at": null
        },
        {
          "id": "F7",
          "kind": "event.service_error",
          "subject": "Servicios de red",
          "data": {
            "count": 0,
            "hours": 24
          },
          "category": "event",
          "label": "Errores de servicios de red",
          "text": "Sin errores en 24 horas",
          "read_from": "Registro «Sistema»",
          "relevant": false,
          "run_id": "R7",
          "observed_at": "2026-12-28T10:24:02.400000Z",
          "occurred_at": null
        },
        {
          "id": "F8",
          "kind": "service.state",
          "subject": "Dnscache",
          "data": {
            "running": true
          },
          "category": "configuration",
          "label": "Servicio Cliente DNS",
          "text": "Cliente DNS en ejecución",
          "read_from": "Servicios de Windows",
          "relevant": false,
          "run_id": "R8",
          "observed_at": "2026-12-28T10:24:01.500000Z",
          "occurred_at": null
        },
        {
          "id": "F9",
          "kind": "service.state",
          "subject": "Dhcp",
          "data": {
            "running": true
          },
          "category": "configuration",
          "label": "Servicio Cliente DHCP",
          "text": "Cliente DHCP en ejecución",
          "read_from": "Servicios de Windows",
          "relevant": false,
          "run_id": "R9",
          "observed_at": "2026-12-28T10:24:02.800000Z",
          "occurred_at": null
        }
      ],
      "hypotheses": [
        {
          "id": "H1",
          "title": "El servidor DNS no responde",
          "origin": "rule",
          "status": "confirmed",
          "confidence": "high",
          "confidence_reason": "Confirmada: la prueba con otro servidor DNS demuestra la causa.",
          "links": [
            {
              "fact_id": "F5",
              "relation": "supports",
              "strength": "strong",
              "rule_id": "C19",
              "explanation": "El DNS configurado no contesta."
            },
            {
              "fact_id": "F6",
              "relation": "supports",
              "strength": "strong",
              "rule_id": "C19",
              "explanation": "Con otro servidor DNS sí hay respuesta."
            }
          ]
        }
      ],
      "pending_checks": [],
      "limitations": [
        {
          "subject": "El motivo del fallo",
          "reason": "No se sabe por qué el servidor DNS no responde.",
          "run_id": null
        }
      ],
      "diagnosis": {
        "level": "confirmed_cause",
        "title": "El servidor DNS no responde",
        "summary": "Hay conexión, pero el equipo no puede encontrar las páginas web.",
        "next_steps": [
          "Comprobar si les ocurre lo mismo a otros equipos de la casa.",
          "Si es así, reiniciar el router.",
          "Si continúa, avisar al proveedor de internet."
        ],
        "ruled_out": [
          "F1",
          "F2",
          "F3",
          "F4",
          "F7",
          "F8",
          "F9"
        ],
        "severity": "high",
        "severity_reason": "Alto: impide navegar, aunque el resto del equipo funciona.",
        "fault_area": null,
        "hypothesis_ids": [
          "H1"
        ],
        "detail": "El Wi-Fi, el router y la salida a internet funcionan. El DNS configurado no contesta.",
        "proof": "con otro servidor DNS, las páginas sí se encuentran.",
        "metrics": [
          {
            "kind": "time",
            "name": "Espera del DNS",
            "value": "4 s"
          },
          {
            "kind": "impact",
            "name": "Impacto en el equipo",
            "value": "Alto"
          }
        ]
      }
    }
  },
  "proveedor": {
    "tareas": {
      "network": "Comprobando router, salida y DNS...",
      "event": "Leyendo eventos de los servicios de red...",
      "system": "Revisando los servicios de red..."
    },
    "investigacion": {
      "id": "proveedor",
      "description": "Ejemplo",
      "incident_type": "connectivity",
      "status": "completed",
      "mode": "rules",
      "source": "simulated",
      "started_at": "2026-12-28T10:24:00Z",
      "finished_at": "2026-12-28T10:24:11.100000Z",
      "runs": [
        {
          "id": "R1",
          "tool": "net.adapters",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 900
        },
        {
          "id": "R2",
          "tool": "net.ip_config",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00.900000Z",
          "duration_ms": 1000
        },
        {
          "id": "R3",
          "tool": "net.ping_gateway",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:01.900000Z",
          "duration_ms": 1100
        },
        {
          "id": "R4",
          "tool": "net.test_tcp",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:03Z",
          "duration_ms": 2100
        },
        {
          "id": "R5",
          "tool": "net.test_tcp",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:05.100000Z",
          "duration_ms": 2100
        },
        {
          "id": "R6",
          "tool": "event.service_errors",
          "agent": "event",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 2400
        },
        {
          "id": "R7",
          "tool": "service.detail",
          "agent": "system",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 1500
        },
        {
          "id": "R8",
          "tool": "service.detail",
          "agent": "system",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:01.500000Z",
          "duration_ms": 1300
        }
      ],
      "facts": [
        {
          "id": "F1",
          "kind": "net.adapter",
          "subject": "Wi-Fi",
          "data": {
            "connected": true
          },
          "category": "network",
          "label": "Adaptador de red",
          "text": "Wi-Fi conectado",
          "read_from": "Adaptadores de red",
          "relevant": false,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:00.900000Z",
          "occurred_at": null
        },
        {
          "id": "F2",
          "kind": "net.ip_address",
          "subject": "Wi-Fi",
          "data": {
            "address": "192.168.1.34",
            "gateway": "192.168.1.1"
          },
          "category": "network",
          "label": "Dirección IP",
          "text": "IP válida: 192.168.1.34",
          "read_from": "Configuración IP",
          "relevant": false,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:01.900000Z",
          "occurred_at": null
        },
        {
          "id": "F3",
          "kind": "net.gateway_ping",
          "subject": "192.168.1.1",
          "data": {
            "replied": true,
            "latency_ms": 3
          },
          "category": "network",
          "label": "Router",
          "text": "El router responde en 3 ms",
          "read_from": "Prueba de conexión",
          "relevant": false,
          "run_id": "R3",
          "observed_at": "2026-12-28T10:24:03Z",
          "occurred_at": null
        },
        {
          "id": "F4",
          "kind": "net.tcp_connection",
          "subject": "Destino externo",
          "data": {
            "connected": false
          },
          "category": "network",
          "label": "Salida a internet",
          "text": "El primer destino externo no responde",
          "read_from": "Prueba de conexión",
          "relevant": true,
          "run_id": "R4",
          "observed_at": "2026-12-28T10:24:05.100000Z",
          "occurred_at": null
        },
        {
          "id": "F5",
          "kind": "net.tcp_connection",
          "subject": "Segundo destino externo",
          "data": {
            "connected": false
          },
          "category": "network",
          "label": "Segundo destino",
          "text": "Otro destino distinto tampoco responde",
          "read_from": "Prueba de conexión",
          "relevant": true,
          "run_id": "R5",
          "observed_at": "2026-12-28T10:24:07.200000Z",
          "occurred_at": null
        },
        {
          "id": "F6",
          "kind": "event.service_error",
          "subject": "Servicios de red",
          "data": {
            "count": 0,
            "hours": 24
          },
          "category": "event",
          "label": "Errores de servicios de red",
          "text": "Sin errores en 24 horas",
          "read_from": "Registro «Sistema»",
          "relevant": false,
          "run_id": "R6",
          "observed_at": "2026-12-28T10:24:02.400000Z",
          "occurred_at": null
        },
        {
          "id": "F7",
          "kind": "service.state",
          "subject": "Dnscache",
          "data": {
            "running": true
          },
          "category": "configuration",
          "label": "Servicio Cliente DNS",
          "text": "Cliente DNS en ejecución",
          "read_from": "Servicios de Windows",
          "relevant": false,
          "run_id": "R7",
          "observed_at": "2026-12-28T10:24:01.500000Z",
          "occurred_at": null
        },
        {
          "id": "F8",
          "kind": "service.state",
          "subject": "Dhcp",
          "data": {
            "running": true
          },
          "category": "configuration",
          "label": "Servicio Cliente DHCP",
          "text": "Cliente DHCP en ejecución",
          "read_from": "Servicios de Windows",
          "relevant": false,
          "run_id": "R8",
          "observed_at": "2026-12-28T10:24:02.800000Z",
          "occurred_at": null
        }
      ],
      "hypotheses": [
        {
          "id": "H1",
          "title": "El proveedor o el router no tienen línea",
          "origin": "rule",
          "status": "supported",
          "confidence": "high",
          "confidence_reason": "Alta: el router responde y fallan dos destinos distintos.",
          "links": [
            {
              "fact_id": "F4",
              "relation": "supports",
              "strength": "strong",
              "rule_id": "C17",
              "explanation": "El primer destino externo no responde."
            },
            {
              "fact_id": "F5",
              "relation": "supports",
              "strength": "strong",
              "rule_id": "C17",
              "explanation": "Un segundo destino tampoco responde."
            }
          ]
        }
      ],
      "pending_checks": [
        {
          "hypothesis_id": "H1",
          "description": "mirar si el router tiene encendida la luz de internet.",
          "tool": null
        }
      ],
      "limitations": [
        {
          "subject": "El punto exacto del fallo",
          "reason": "Desde el equipo no se puede saber si falla la línea o el router.",
          "run_id": null
        }
      ],
      "diagnosis": {
        "level": "fault_area",
        "title": "El fallo está fuera de tu equipo",
        "summary": "Tu equipo llega hasta el router, pero desde ahí no hay salida a internet.",
        "next_steps": [
          "Mirar si el router tiene encendida la luz de internet.",
          "Reiniciar el router y esperar unos minutos.",
          "Si continúa, avisar al proveedor de internet."
        ],
        "ruled_out": [
          "F1",
          "F2",
          "F3",
          "F6",
          "F7",
          "F8"
        ],
        "severity": "high",
        "severity_reason": "Alto: no hay conexión a internet.",
        "fault_area": "Router o proveedor de internet",
        "hypothesis_ids": [],
        "detail": null,
        "proof": null,
        "metrics": []
      }
    }
  },
  "wifi": {
    "tareas": {
      "network": "Comprobando router, salida y DNS...",
      "event": "Leyendo eventos de los servicios de red...",
      "system": "Revisando los servicios de red..."
    },
    "investigacion": {
      "id": "wifi",
      "description": "Ejemplo",
      "incident_type": "connectivity",
      "status": "completed",
      "mode": "rules",
      "source": "simulated",
      "started_at": "2026-12-28T10:24:00Z",
      "finished_at": "2026-12-28T10:24:11.500000Z",
      "runs": [
        {
          "id": "R1",
          "tool": "net.adapters",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 900
        },
        {
          "id": "R2",
          "tool": "net.wifi_signal",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00.900000Z",
          "duration_ms": 1200
        },
        {
          "id": "R3",
          "tool": "net.ip_config",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:02.100000Z",
          "duration_ms": 1000
        },
        {
          "id": "R4",
          "tool": "net.ping_gateway",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:03.100000Z",
          "duration_ms": 2100
        },
        {
          "id": "R5",
          "tool": "net.test_tcp",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:05.200000Z",
          "duration_ms": 1300
        },
        {
          "id": "R6",
          "tool": "net.resolve_dns",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:06.500000Z",
          "duration_ms": 1100
        },
        {
          "id": "R7",
          "tool": "event.service_errors",
          "agent": "event",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 2400
        },
        {
          "id": "R8",
          "tool": "service.detail",
          "agent": "system",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 1500
        },
        {
          "id": "R9",
          "tool": "service.detail",
          "agent": "system",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:01.500000Z",
          "duration_ms": 1300
        }
      ],
      "facts": [
        {
          "id": "F1",
          "kind": "net.adapter",
          "subject": "Wi-Fi",
          "data": {
            "connected": true
          },
          "category": "network",
          "label": "Adaptador de red",
          "text": "Wi-Fi conectado",
          "read_from": "Adaptadores de red",
          "relevant": false,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:00.900000Z",
          "occurred_at": null
        },
        {
          "id": "F2",
          "kind": "net.wifi_signal",
          "subject": "Wi-Fi",
          "data": {
            "signal_percent": 32
          },
          "category": "network",
          "label": "Señal del Wi-Fi",
          "text": "Señal al 32 %, por debajo de lo normal",
          "read_from": "Estado del Wi-Fi",
          "relevant": true,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:02.100000Z",
          "occurred_at": null
        },
        {
          "id": "F3",
          "kind": "net.ip_address",
          "subject": "Wi-Fi",
          "data": {
            "address": "192.168.1.34",
            "gateway": "192.168.1.1"
          },
          "category": "network",
          "label": "Dirección IP",
          "text": "IP válida: 192.168.1.34",
          "read_from": "Configuración IP",
          "relevant": false,
          "run_id": "R3",
          "observed_at": "2026-12-28T10:24:03.100000Z",
          "occurred_at": null
        },
        {
          "id": "F4",
          "kind": "net.gateway_ping",
          "subject": "192.168.1.1",
          "data": {
            "replied": true,
            "latency_ms": 85,
            "lost_percent": 20
          },
          "category": "network",
          "label": "Router",
          "text": "El router tarda 85 ms y pierde 2 de cada 10 respuestas",
          "read_from": "Prueba de conexión",
          "relevant": true,
          "run_id": "R4",
          "observed_at": "2026-12-28T10:24:05.200000Z",
          "occurred_at": null
        },
        {
          "id": "F5",
          "kind": "net.tcp_connection",
          "subject": "Destino externo",
          "data": {
            "connected": true
          },
          "category": "network",
          "label": "Salida a internet",
          "text": "La conexión con el exterior funciona",
          "read_from": "Prueba de conexión",
          "relevant": false,
          "run_id": "R5",
          "observed_at": "2026-12-28T10:24:06.500000Z",
          "occurred_at": null
        },
        {
          "id": "F6",
          "kind": "dns.resolution",
          "subject": "DNS configurado",
          "data": {
            "resolved": true,
            "latency_ms": 18
          },
          "category": "network",
          "label": "DNS configurado",
          "text": "El DNS contesta en 18 ms",
          "read_from": "Consulta DNS",
          "relevant": false,
          "run_id": "R6",
          "observed_at": "2026-12-28T10:24:07.600000Z",
          "occurred_at": null
        },
        {
          "id": "F7",
          "kind": "event.service_error",
          "subject": "Servicios de red",
          "data": {
            "count": 0,
            "hours": 24
          },
          "category": "event",
          "label": "Errores de servicios de red",
          "text": "Sin errores en 24 horas",
          "read_from": "Registro «Sistema»",
          "relevant": false,
          "run_id": "R7",
          "observed_at": "2026-12-28T10:24:02.400000Z",
          "occurred_at": null
        },
        {
          "id": "F8",
          "kind": "service.state",
          "subject": "Dnscache",
          "data": {
            "running": true
          },
          "category": "configuration",
          "label": "Servicio Cliente DNS",
          "text": "Cliente DNS en ejecución",
          "read_from": "Servicios de Windows",
          "relevant": false,
          "run_id": "R8",
          "observed_at": "2026-12-28T10:24:01.500000Z",
          "occurred_at": null
        },
        {
          "id": "F9",
          "kind": "service.state",
          "subject": "Dhcp",
          "data": {
            "running": true
          },
          "category": "configuration",
          "label": "Servicio Cliente DHCP",
          "text": "Cliente DHCP en ejecución",
          "read_from": "Servicios de Windows",
          "relevant": false,
          "run_id": "R9",
          "observed_at": "2026-12-28T10:24:02.800000Z",
          "occurred_at": null
        }
      ],
      "hypotheses": [
        {
          "id": "H1",
          "title": "La señal del Wi-Fi es débil",
          "origin": "rule",
          "status": "supported",
          "confidence": "medium",
          "confidence_reason": "Media: la señal es baja y el router contesta con pérdidas, pero falta la prueba.",
          "links": [
            {
              "fact_id": "F2",
              "relation": "supports",
              "strength": "medium",
              "rule_id": "C06",
              "explanation": "La señal del Wi-Fi es baja."
            },
            {
              "fact_id": "F4",
              "relation": "supports",
              "strength": "medium",
              "rule_id": "C16",
              "explanation": "La conexión con el router es lenta y tiene pérdidas."
            }
          ]
        }
      ],
      "pending_checks": [
        {
          "hypothesis_id": "H1",
          "description": "ver si mejora más cerca del router o con cable.",
          "tool": null
        }
      ],
      "limitations": [
        {
          "subject": "El motivo de la señal débil",
          "reason": "No se sabe si es por la distancia, las paredes u otras redes.",
          "run_id": null
        }
      ],
      "diagnosis": {
        "level": "probable_cause",
        "title": "La señal del Wi-Fi es débil",
        "summary": "El equipo está conectado, pero la señal llega floja y la conexión puede ir lenta o cortarse.",
        "next_steps": [
          "Acercar el equipo al router y repetir el diagnóstico.",
          "Probar con cable para comparar.",
          "Si mejora, cambiar el router o el equipo de sitio."
        ],
        "ruled_out": [
          "F1",
          "F3",
          "F5",
          "F6",
          "F7",
          "F8",
          "F9"
        ],
        "severity": "moderate",
        "severity_reason": "Moderado: hay conexión, pero es lenta y pierde datos.",
        "fault_area": null,
        "hypothesis_ids": [
          "H1"
        ],
        "detail": "La señal está al 32 % y el router contesta despacio y con pérdidas. La salida a internet y el DNS funcionan.",
        "proof": null,
        "metrics": [
          {
            "kind": "signal",
            "name": "Señal del Wi-Fi",
            "value": "32 %"
          },
          {
            "kind": "time",
            "name": "Respuesta del router",
            "value": "85 ms"
          }
        ]
      }
    }
  }
};
