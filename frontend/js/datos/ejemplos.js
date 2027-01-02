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
  "contradictorio": {
    "tareas": {
      "network": "Comprobando router, salida y DNS...",
      "event": "Leyendo eventos de los servicios de red...",
      "system": "Revisando los servicios de red..."
    },
    "investigacion": {
      "id": "contradictorio",
      "description": "Ejemplo",
      "incident_type": "connectivity",
      "status": "completed",
      "mode": "rules",
      "source": "simulated",
      "started_at": "2026-12-28T10:24:00Z",
      "finished_at": "2026-12-28T10:24:15.970000Z",
      "runs": [
        {
          "id": "R1",
          "tool": "net.adapters",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 700
        },
        {
          "id": "R2",
          "tool": "net.devices",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00.700000Z",
          "duration_ms": 600
        },
        {
          "id": "R3",
          "tool": "net.ip_config",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:01.300000Z",
          "duration_ms": 900
        },
        {
          "id": "R4",
          "tool": "net.ping_gateway",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:02.200000Z",
          "duration_ms": 900
        },
        {
          "id": "R5",
          "tool": "net.neighbors",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:03.100000Z",
          "duration_ms": 500
        },
        {
          "id": "R6",
          "tool": "net.test_tcp",
          "agent": "network",
          "params": {
            "destination": "1.1.1.1"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:03.600000Z",
          "duration_ms": 3400
        },
        {
          "id": "R7",
          "tool": "net.test_tcp",
          "agent": "network",
          "params": {
            "destination": "8.8.8.8"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:07Z",
          "duration_ms": 3400
        },
        {
          "id": "R8",
          "tool": "net.resolve_dns",
          "agent": "network",
          "params": {
            "name": "www.microsoft.com"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:10.400000Z",
          "duration_ms": 418
        },
        {
          "id": "R9",
          "tool": "net.resolve_dns",
          "agent": "network",
          "params": {
            "name": "www.google.com"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:10.818000Z",
          "duration_ms": 421
        },
        {
          "id": "R10",
          "tool": "net.resolve_dns",
          "agent": "network",
          "params": {
            "name": "www.google.com",
            "server": "1.1.1.1"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:11.239000Z",
          "duration_ms": 431
        },
        {
          "id": "R11",
          "tool": "net.proxy",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:11.670000Z",
          "duration_ms": 400
        },
        {
          "id": "R12",
          "tool": "event.service_errors",
          "agent": "event",
          "params": {},
          "status": "empty",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 2400
        },
        {
          "id": "R13",
          "tool": "service.detail",
          "agent": "system",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 2100
        }
      ],
      "facts": [
        {
          "id": "F1",
          "kind": "net.adapter",
          "subject": "Wi-Fi",
          "data": {
            "state": "connected",
            "slow_cable": false,
            "medium": "wifi",
            "description": "Tarjeta Wi-Fi"
          },
          "category": "network",
          "label": "Adaptador de red",
          "text": "Wi-Fi conectado",
          "read_from": "Adaptadores de red",
          "relevant": false,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:00.700000Z",
          "occurred_at": null
        },
        {
          "id": "F2",
          "kind": "net.adapter",
          "subject": "Ethernet",
          "data": {
            "state": "disconnected",
            "slow_cable": false,
            "medium": "cable",
            "description": "Tarjeta de cable"
          },
          "category": "network",
          "label": "Adaptador de red",
          "text": "Ethernet sin conexión",
          "read_from": "Adaptadores de red",
          "relevant": false,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:00.700000Z",
          "occurred_at": null
        },
        {
          "id": "F3",
          "kind": "net.device",
          "subject": "Tarjeta Wi-Fi",
          "data": {
            "problem": 0
          },
          "category": "configuration",
          "label": "Dispositivo de red",
          "text": "Tarjeta Wi-Fi: Windows la detecta sin problemas",
          "read_from": "Dispositivos de Windows",
          "relevant": false,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:01.300000Z",
          "occurred_at": null
        },
        {
          "id": "F4",
          "kind": "net.device",
          "subject": "Tarjeta de cable",
          "data": {
            "problem": 0
          },
          "category": "configuration",
          "label": "Dispositivo de red",
          "text": "Tarjeta de cable: Windows la detecta sin problemas",
          "read_from": "Dispositivos de Windows",
          "relevant": false,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:01.300000Z",
          "occurred_at": null
        },
        {
          "id": "F5",
          "kind": "net.ip_address",
          "subject": "Wi-Fi",
          "data": {
            "dhcp": true,
            "addresses": [
              {
                "address": "192.168.1.34",
                "prefix": 24,
                "automatic": false,
                "duplicate": false
              }
            ],
            "dns": [
              "192.168.1.1"
            ]
          },
          "category": "network",
          "label": "Dirección IP",
          "text": "Dirección IP: 192.168.1.34",
          "read_from": "Configuración IP",
          "relevant": false,
          "run_id": "R3",
          "observed_at": "2026-12-28T10:24:02.200000Z",
          "occurred_at": null
        },
        {
          "id": "F6",
          "kind": "net.gateway",
          "subject": "Wi-Fi",
          "data": {
            "gateways": [
              "192.168.1.1"
            ]
          },
          "category": "network",
          "label": "Puerta de enlace",
          "text": "Puerta de enlace: 192.168.1.1",
          "read_from": "Configuración IP",
          "relevant": false,
          "run_id": "R3",
          "observed_at": "2026-12-28T10:24:02.200000Z",
          "occurred_at": null
        },
        {
          "id": "F7",
          "kind": "net.gateway_ping",
          "subject": "192.168.1.1",
          "data": {
            "replied": true,
            "latency_ms": 3,
            "slow": false,
            "lost": 0,
            "sent": 4
          },
          "category": "network",
          "label": "Router",
          "text": "El router responde en 3 ms",
          "read_from": "Prueba con el router",
          "relevant": false,
          "run_id": "R4",
          "observed_at": "2026-12-28T10:24:03.100000Z",
          "occurred_at": null
        },
        {
          "id": "F8",
          "kind": "net.neighbor",
          "subject": "192.168.1.1",
          "data": {
            "seen": "now"
          },
          "category": "network",
          "label": "Router en la red",
          "text": "El router aparece en la red",
          "read_from": "Equipos vecinos",
          "relevant": false,
          "run_id": "R5",
          "observed_at": "2026-12-28T10:24:03.600000Z",
          "occurred_at": null
        },
        {
          "id": "F9",
          "kind": "net.tcp_connection",
          "subject": "1.1.1.1",
          "data": {
            "status": "timeout",
            "latency_ms": 8000,
            "slow": true
          },
          "category": "network",
          "label": "Salida a internet",
          "text": "1.1.1.1 no ha contestado en 8 segundos",
          "read_from": "Prueba de conexión",
          "relevant": true,
          "run_id": "R6",
          "observed_at": "2026-12-28T10:24:07Z",
          "occurred_at": null
        },
        {
          "id": "F10",
          "kind": "net.tcp_connection",
          "subject": "8.8.8.8",
          "data": {
            "status": "timeout",
            "latency_ms": 8000,
            "slow": true
          },
          "category": "network",
          "label": "Salida a internet",
          "text": "8.8.8.8 no ha contestado en 8 segundos",
          "read_from": "Prueba de conexión",
          "relevant": true,
          "run_id": "R7",
          "observed_at": "2026-12-28T10:24:10.400000Z",
          "occurred_at": null
        },
        {
          "id": "F11",
          "kind": "dns.resolution",
          "subject": "www.microsoft.com",
          "data": {
            "configured": true,
            "servers": [
              "192.168.1.1"
            ],
            "status": "resolved",
            "latency_ms": 18,
            "slow": false
          },
          "category": "network",
          "label": "DNS configurado",
          "text": "El DNS configurado encuentra www.microsoft.com en 18 ms",
          "read_from": "Consulta DNS",
          "relevant": false,
          "run_id": "R8",
          "observed_at": "2026-12-28T10:24:10.818000Z",
          "occurred_at": null
        },
        {
          "id": "F12",
          "kind": "dns.resolution",
          "subject": "www.google.com",
          "data": {
            "configured": true,
            "servers": [
              "192.168.1.1"
            ],
            "status": "resolved",
            "latency_ms": 21,
            "slow": false
          },
          "category": "network",
          "label": "DNS configurado",
          "text": "El DNS configurado encuentra www.google.com en 21 ms",
          "read_from": "Consulta DNS",
          "relevant": false,
          "run_id": "R9",
          "observed_at": "2026-12-28T10:24:11.239000Z",
          "occurred_at": null
        },
        {
          "id": "F13",
          "kind": "dns.resolution",
          "subject": "www.google.com",
          "data": {
            "configured": false,
            "servers": [
              "1.1.1.1"
            ],
            "status": "resolved",
            "latency_ms": 31,
            "slow": false
          },
          "category": "network",
          "label": "DNS público",
          "text": "El DNS público 1.1.1.1 encuentra www.google.com en 31 ms",
          "read_from": "Consulta DNS",
          "relevant": false,
          "run_id": "R10",
          "observed_at": "2026-12-28T10:24:11.670000Z",
          "occurred_at": null
        },
        {
          "id": "F14",
          "kind": "net.proxy",
          "subject": "Equipo",
          "data": {
            "enabled": false,
            "status": null,
            "automatic": false
          },
          "category": "configuration",
          "label": "Proxy",
          "text": "No hay ningún proxy",
          "read_from": "Configuración de proxy",
          "relevant": false,
          "run_id": "R11",
          "observed_at": "2026-12-28T10:24:12.070000Z",
          "occurred_at": null
        },
        {
          "id": "F15",
          "kind": "event.no_service_errors",
          "subject": "Servicios de red",
          "data": {},
          "category": "event",
          "label": "Eventos de servicios",
          "text": "Sin errores recientes en los servicios de red",
          "read_from": "Eventos de Windows",
          "relevant": false,
          "run_id": "R12",
          "observed_at": "2026-12-28T10:24:02.400000Z",
          "occurred_at": null
        },
        {
          "id": "F16",
          "kind": "service.all_ok",
          "subject": "Servicios de red",
          "data": {
            "names": [
              "Dhcp",
              "Dnscache",
              "WlanSvc"
            ]
          },
          "category": "configuration",
          "label": "Servicio de Windows",
          "text": "Los servicios de red están como deben",
          "read_from": "Servicios de Windows",
          "relevant": false,
          "run_id": "R13",
          "observed_at": "2026-12-28T10:24:02.100000Z",
          "occurred_at": null
        }
      ],
      "hypotheses": [
        {
          "id": "H1",
          "title": "El fallo está fuera de tu equipo",
          "origin": "rule",
          "status": "discarded",
          "confidence": "low",
          "confidence_reason": "Descartada: Un servidor de internet sí ha contestado.",
          "links": [
            {
              "fact_id": "F9",
              "relation": "supports",
              "strength": "strong",
              "rule_id": "C17",
              "explanation": "Desde el router no se llega a este destino."
            },
            {
              "fact_id": "F10",
              "relation": "supports",
              "strength": "strong",
              "rule_id": "C17",
              "explanation": "Desde el router no se llega a este destino."
            },
            {
              "fact_id": "F7",
              "relation": "supports",
              "strength": "weak",
              "rule_id": "C17",
              "explanation": "El equipo sí llega hasta el router."
            },
            {
              "fact_id": "F8",
              "relation": "supports",
              "strength": "weak",
              "rule_id": "C17",
              "explanation": "El equipo sí llega hasta el router."
            },
            {
              "fact_id": "F13",
              "relation": "contradicts",
              "strength": "strong",
              "rule_id": "C17",
              "explanation": "Un servidor de internet sí ha contestado."
            }
          ]
        }
      ],
      "pending_checks": [],
      "limitations": [
        {
          "subject": "El motivo",
          "reason": "Los datos no apuntan a una sola causa.",
          "run_id": null
        }
      ],
      "diagnosis": {
        "level": "fault_area",
        "title": "El fallo parece estar en el router o la línea de internet",
        "summary": "Se sabe qué parte falla, pero las comprobaciones no apuntan a una sola causa.",
        "next_steps": [
          "Repetir el diagnóstico dentro de unos minutos.",
          "Comprobar si les ocurre lo mismo a otros equipos de la casa."
        ],
        "ruled_out": [
          "F1",
          "F3",
          "F4",
          "F5",
          "F6",
          "F7",
          "F8",
          "F11",
          "F12",
          "F13",
          "F14",
          "F15",
          "F16"
        ],
        "coverage": "full",
        "severity": "high",
        "severity_reason": "Alto: una parte de la conexión no funciona.",
        "fault_area": "El router o la línea de internet",
        "hypothesis_ids": [],
        "detail": null,
        "proof": null,
        "metrics": []
      },
      "ai": null
    }
  },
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
      "finished_at": "2026-12-28T10:24:09.590000Z",
      "runs": [
        {
          "id": "R1",
          "tool": "net.adapters",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 700
        },
        {
          "id": "R2",
          "tool": "net.devices",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00.700000Z",
          "duration_ms": 600
        },
        {
          "id": "R3",
          "tool": "net.ip_config",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:01.300000Z",
          "duration_ms": 900
        },
        {
          "id": "R4",
          "tool": "net.ping_gateway",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:02.200000Z",
          "duration_ms": 900
        },
        {
          "id": "R5",
          "tool": "net.neighbors",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:03.100000Z",
          "duration_ms": 500
        },
        {
          "id": "R6",
          "tool": "net.test_tcp",
          "agent": "network",
          "params": {
            "destination": "1.1.1.1"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:03.600000Z",
          "duration_ms": 424
        },
        {
          "id": "R7",
          "tool": "net.test_tcp",
          "agent": "network",
          "params": {
            "destination": "8.8.8.8"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:04.024000Z",
          "duration_ms": 427
        },
        {
          "id": "R8",
          "tool": "net.resolve_dns",
          "agent": "network",
          "params": {
            "name": "www.microsoft.com"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:04.451000Z",
          "duration_ms": 418
        },
        {
          "id": "R9",
          "tool": "net.resolve_dns",
          "agent": "network",
          "params": {
            "name": "www.google.com"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:04.869000Z",
          "duration_ms": 421
        },
        {
          "id": "R10",
          "tool": "net.proxy",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:05.290000Z",
          "duration_ms": 400
        },
        {
          "id": "R11",
          "tool": "event.service_errors",
          "agent": "event",
          "params": {},
          "status": "empty",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 2400
        },
        {
          "id": "R12",
          "tool": "service.detail",
          "agent": "system",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 2100
        }
      ],
      "facts": [
        {
          "id": "F1",
          "kind": "net.adapter",
          "subject": "Wi-Fi",
          "data": {
            "state": "connected",
            "slow_cable": false,
            "medium": "wifi",
            "description": "Tarjeta Wi-Fi"
          },
          "category": "network",
          "label": "Adaptador de red",
          "text": "Wi-Fi conectado",
          "read_from": "Adaptadores de red",
          "relevant": false,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:00.700000Z",
          "occurred_at": null
        },
        {
          "id": "F2",
          "kind": "net.adapter",
          "subject": "Ethernet",
          "data": {
            "state": "disconnected",
            "slow_cable": false,
            "medium": "cable",
            "description": "Tarjeta de cable"
          },
          "category": "network",
          "label": "Adaptador de red",
          "text": "Ethernet sin conexión",
          "read_from": "Adaptadores de red",
          "relevant": false,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:00.700000Z",
          "occurred_at": null
        },
        {
          "id": "F3",
          "kind": "net.device",
          "subject": "Tarjeta Wi-Fi",
          "data": {
            "problem": 0
          },
          "category": "configuration",
          "label": "Dispositivo de red",
          "text": "Tarjeta Wi-Fi: Windows la detecta sin problemas",
          "read_from": "Dispositivos de Windows",
          "relevant": false,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:01.300000Z",
          "occurred_at": null
        },
        {
          "id": "F4",
          "kind": "net.device",
          "subject": "Tarjeta de cable",
          "data": {
            "problem": 0
          },
          "category": "configuration",
          "label": "Dispositivo de red",
          "text": "Tarjeta de cable: Windows la detecta sin problemas",
          "read_from": "Dispositivos de Windows",
          "relevant": false,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:01.300000Z",
          "occurred_at": null
        },
        {
          "id": "F5",
          "kind": "net.ip_address",
          "subject": "Wi-Fi",
          "data": {
            "dhcp": true,
            "addresses": [
              {
                "address": "192.168.1.34",
                "prefix": 24,
                "automatic": false,
                "duplicate": false
              }
            ],
            "dns": [
              "192.168.1.1"
            ]
          },
          "category": "network",
          "label": "Dirección IP",
          "text": "Dirección IP: 192.168.1.34",
          "read_from": "Configuración IP",
          "relevant": false,
          "run_id": "R3",
          "observed_at": "2026-12-28T10:24:02.200000Z",
          "occurred_at": null
        },
        {
          "id": "F6",
          "kind": "net.gateway",
          "subject": "Wi-Fi",
          "data": {
            "gateways": [
              "192.168.1.1"
            ]
          },
          "category": "network",
          "label": "Puerta de enlace",
          "text": "Puerta de enlace: 192.168.1.1",
          "read_from": "Configuración IP",
          "relevant": false,
          "run_id": "R3",
          "observed_at": "2026-12-28T10:24:02.200000Z",
          "occurred_at": null
        },
        {
          "id": "F7",
          "kind": "net.gateway_ping",
          "subject": "192.168.1.1",
          "data": {
            "replied": true,
            "latency_ms": 3,
            "slow": false,
            "lost": 0,
            "sent": 4
          },
          "category": "network",
          "label": "Router",
          "text": "El router responde en 3 ms",
          "read_from": "Prueba con el router",
          "relevant": false,
          "run_id": "R4",
          "observed_at": "2026-12-28T10:24:03.100000Z",
          "occurred_at": null
        },
        {
          "id": "F8",
          "kind": "net.neighbor",
          "subject": "192.168.1.1",
          "data": {
            "seen": "now"
          },
          "category": "network",
          "label": "Router en la red",
          "text": "El router aparece en la red",
          "read_from": "Equipos vecinos",
          "relevant": false,
          "run_id": "R5",
          "observed_at": "2026-12-28T10:24:03.600000Z",
          "occurred_at": null
        },
        {
          "id": "F9",
          "kind": "net.tcp_connection",
          "subject": "1.1.1.1",
          "data": {
            "status": "connected",
            "latency_ms": 24,
            "slow": false
          },
          "category": "network",
          "label": "Salida a internet",
          "text": "1.1.1.1 contesta en 24 ms",
          "read_from": "Prueba de conexión",
          "relevant": false,
          "run_id": "R6",
          "observed_at": "2026-12-28T10:24:04.024000Z",
          "occurred_at": null
        },
        {
          "id": "F10",
          "kind": "net.tcp_connection",
          "subject": "8.8.8.8",
          "data": {
            "status": "connected",
            "latency_ms": 27,
            "slow": false
          },
          "category": "network",
          "label": "Salida a internet",
          "text": "8.8.8.8 contesta en 27 ms",
          "read_from": "Prueba de conexión",
          "relevant": false,
          "run_id": "R7",
          "observed_at": "2026-12-28T10:24:04.451000Z",
          "occurred_at": null
        },
        {
          "id": "F11",
          "kind": "dns.resolution",
          "subject": "www.microsoft.com",
          "data": {
            "configured": true,
            "servers": [
              "192.168.1.1"
            ],
            "status": "resolved",
            "latency_ms": 18,
            "slow": false
          },
          "category": "network",
          "label": "DNS configurado",
          "text": "El DNS configurado encuentra www.microsoft.com en 18 ms",
          "read_from": "Consulta DNS",
          "relevant": false,
          "run_id": "R8",
          "observed_at": "2026-12-28T10:24:04.869000Z",
          "occurred_at": null
        },
        {
          "id": "F12",
          "kind": "dns.resolution",
          "subject": "www.google.com",
          "data": {
            "configured": true,
            "servers": [
              "192.168.1.1"
            ],
            "status": "resolved",
            "latency_ms": 21,
            "slow": false
          },
          "category": "network",
          "label": "DNS configurado",
          "text": "El DNS configurado encuentra www.google.com en 21 ms",
          "read_from": "Consulta DNS",
          "relevant": false,
          "run_id": "R9",
          "observed_at": "2026-12-28T10:24:05.290000Z",
          "occurred_at": null
        },
        {
          "id": "F13",
          "kind": "net.proxy",
          "subject": "Equipo",
          "data": {
            "enabled": false,
            "status": null,
            "automatic": false
          },
          "category": "configuration",
          "label": "Proxy",
          "text": "No hay ningún proxy",
          "read_from": "Configuración de proxy",
          "relevant": false,
          "run_id": "R10",
          "observed_at": "2026-12-28T10:24:05.690000Z",
          "occurred_at": null
        },
        {
          "id": "F14",
          "kind": "event.no_service_errors",
          "subject": "Servicios de red",
          "data": {},
          "category": "event",
          "label": "Eventos de servicios",
          "text": "Sin errores recientes en los servicios de red",
          "read_from": "Eventos de Windows",
          "relevant": false,
          "run_id": "R11",
          "observed_at": "2026-12-28T10:24:02.400000Z",
          "occurred_at": null
        },
        {
          "id": "F15",
          "kind": "service.all_ok",
          "subject": "Servicios de red",
          "data": {
            "names": [
              "Dhcp",
              "Dnscache",
              "WlanSvc"
            ]
          },
          "category": "configuration",
          "label": "Servicio de Windows",
          "text": "Los servicios de red están como deben",
          "read_from": "Servicios de Windows",
          "relevant": false,
          "run_id": "R12",
          "observed_at": "2026-12-28T10:24:02.100000Z",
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
          "F3",
          "F4",
          "F5",
          "F6",
          "F7",
          "F8",
          "F9",
          "F10",
          "F11",
          "F12",
          "F13",
          "F14",
          "F15"
        ],
        "coverage": "full",
        "severity": null,
        "severity_reason": null,
        "fault_area": null,
        "hypothesis_ids": [],
        "detail": null,
        "proof": null,
        "metrics": []
      },
      "ai": null
    }
  },
  "cpu": {
    "tareas": {
      "system": "Midiendo procesador, memoria, disco y programas...",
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
      "finished_at": "2026-12-28T10:24:11.400000Z",
      "runs": [
        {
          "id": "R1",
          "tool": "system.load",
          "agent": "system",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 4100
        },
        {
          "id": "R2",
          "tool": "system.processes",
          "agent": "system",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:04.100000Z",
          "duration_ms": 1900
        },
        {
          "id": "R3",
          "tool": "system.disk",
          "agent": "system",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:06Z",
          "duration_ms": 900
        },
        {
          "id": "R4",
          "tool": "system.uptime",
          "agent": "system",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:06.900000Z",
          "duration_ms": 600
        },
        {
          "id": "R5",
          "tool": "event.disk_errors",
          "agent": "event",
          "params": {
            "days": 7
          },
          "status": "empty",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 2300
        },
        {
          "id": "R6",
          "tool": "event.app_hangs",
          "agent": "event",
          "params": {
            "hours": 24
          },
          "status": "empty",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:02.300000Z",
          "duration_ms": 1700
        }
      ],
      "facts": [
        {
          "id": "F1",
          "kind": "cpu.usage",
          "subject": "Procesador",
          "data": {
            "percent": 93,
            "high": true,
            "peak": false
          },
          "category": "metric",
          "label": "Uso del procesador",
          "text": "Procesador al 93 % de media",
          "read_from": "Contadores de rendimiento",
          "relevant": true,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:04.100000Z",
          "occurred_at": null
        },
        {
          "id": "F2",
          "kind": "cpu.queue",
          "subject": "Procesador",
          "data": {
            "waiting": 14,
            "high": true
          },
          "category": "metric",
          "label": "Tareas en espera",
          "text": "14 tareas esperando al procesador",
          "read_from": "Contadores de rendimiento",
          "relevant": true,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:04.100000Z",
          "occurred_at": null
        },
        {
          "id": "F3",
          "kind": "memory.available",
          "subject": "Memoria",
          "data": {
            "free_mb": 9300,
            "total_mb": 16086,
            "low": false,
            "paging": false
          },
          "category": "metric",
          "label": "Memoria libre",
          "text": "9,1 GB libres de 15,7 GB",
          "read_from": "Contadores de rendimiento",
          "relevant": false,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:04.100000Z",
          "occurred_at": null
        },
        {
          "id": "F4",
          "kind": "disk.activity",
          "subject": "Disco",
          "data": {
            "percent": 6,
            "busy": false,
            "queue": false
          },
          "category": "metric",
          "label": "Actividad del disco",
          "text": "Disco ocupado el 6 % del tiempo",
          "read_from": "Contadores de rendimiento",
          "relevant": false,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:04.100000Z",
          "occurred_at": null
        },
        {
          "id": "F5",
          "kind": "disk.latency",
          "subject": "Disco",
          "data": {
            "latency_ms": 1.2,
            "slow": false
          },
          "category": "metric",
          "label": "Respuesta del disco",
          "text": "El disco tarda 1,2 ms de media",
          "read_from": "Contadores de rendimiento",
          "relevant": false,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:04.100000Z",
          "occurred_at": null
        },
        {
          "id": "F6",
          "kind": "process.cpu",
          "subject": "UpdateService",
          "data": {
            "value": 78.0,
            "leads": true
          },
          "category": "process",
          "label": "Programa que más procesador usa",
          "text": "UpdateService usa el 78 % del procesador",
          "read_from": "Lista de procesos",
          "relevant": true,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:06Z",
          "occurred_at": null
        },
        {
          "id": "F7",
          "kind": "process.cpu",
          "subject": "chrome",
          "data": {
            "value": 6.0,
            "leads": false
          },
          "category": "process",
          "label": "Programa que más procesador usa",
          "text": "chrome usa el 6 % del procesador",
          "read_from": "Lista de procesos",
          "relevant": false,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:06Z",
          "occurred_at": null
        },
        {
          "id": "F8",
          "kind": "process.memory",
          "subject": "chrome",
          "data": {
            "value": 2100.0,
            "leads": false
          },
          "category": "process",
          "label": "Programa que más memoria usa",
          "text": "chrome usa 2,1 GB de memoria",
          "read_from": "Lista de procesos",
          "relevant": false,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:06Z",
          "occurred_at": null
        },
        {
          "id": "F9",
          "kind": "process.memory",
          "subject": "UpdateService",
          "data": {
            "value": 310.0,
            "leads": false
          },
          "category": "process",
          "label": "Programa que más memoria usa",
          "text": "UpdateService usa 310 MB de memoria",
          "read_from": "Lista de procesos",
          "relevant": false,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:06Z",
          "occurred_at": null
        },
        {
          "id": "F10",
          "kind": "process.own",
          "subject": "SENTINEL",
          "data": {
            "value": 1.0
          },
          "category": "process",
          "label": "Lo que usa SENTINEL",
          "text": "El análisis usa el 1 % del procesador",
          "read_from": "Lista de procesos",
          "relevant": false,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:06Z",
          "occurred_at": null
        },
        {
          "id": "F11",
          "kind": "disk.space",
          "subject": "C:",
          "data": {
            "free_gb": 312.0,
            "percent": 66,
            "low": false,
            "very_low": false
          },
          "category": "metric",
          "label": "Espacio libre",
          "text": "312 GB libres en C: (66 %)",
          "read_from": "Discos",
          "relevant": false,
          "run_id": "R3",
          "observed_at": "2026-12-28T10:24:06.900000Z",
          "occurred_at": null
        },
        {
          "id": "F12",
          "kind": "disk.health",
          "subject": "Disco SSD",
          "data": {
            "healthy": true,
            "mechanical": false
          },
          "category": "configuration",
          "label": "Salud del disco",
          "text": "Disco SSD: Windows lo ve sano",
          "read_from": "Discos",
          "relevant": false,
          "run_id": "R3",
          "observed_at": "2026-12-28T10:24:06.900000Z",
          "occurred_at": null
        },
        {
          "id": "F13",
          "kind": "system.uptime",
          "subject": "Windows",
          "data": {
            "minutes": 1560,
            "starting": false
          },
          "category": "configuration",
          "label": "Tiempo desde el último reinicio",
          "text": "Windows se reinició hace 1 día",
          "read_from": "Sistema",
          "relevant": false,
          "run_id": "R4",
          "observed_at": "2026-12-28T10:24:07.500000Z",
          "occurred_at": null
        },
        {
          "id": "F14",
          "kind": "event.no_disk_errors",
          "subject": "Discos",
          "data": {},
          "category": "event",
          "label": "Errores de disco",
          "text": "Sin errores de disco en 7 días",
          "read_from": "Eventos de disco",
          "relevant": false,
          "run_id": "R5",
          "observed_at": "2026-12-28T10:24:02.300000Z",
          "occurred_at": null
        },
        {
          "id": "F15",
          "kind": "event.no_app_hangs",
          "subject": "Programas",
          "data": {},
          "category": "event",
          "label": "Programas bloqueados",
          "text": "Ningún programa bloqueado en 24 horas",
          "read_from": "Eventos de programas",
          "relevant": false,
          "run_id": "R6",
          "observed_at": "2026-12-28T10:24:04Z",
          "occurred_at": null
        }
      ],
      "hypotheses": [
        {
          "id": "H1",
          "title": "Un programa está ocupando el procesador",
          "origin": "rule",
          "status": "confirmed",
          "confidence": "high",
          "confidence_reason": "Confirmada: ha superado su prueba.",
          "links": [
            {
              "fact_id": "F6",
              "relation": "supports",
              "strength": "strong",
              "rule_id": "R02",
              "explanation": "Usa más de la mitad del procesador."
            },
            {
              "fact_id": "F1",
              "relation": "supports",
              "strength": "strong",
              "rule_id": "R02",
              "explanation": "El procesador está al límite."
            }
          ]
        }
      ],
      "pending_checks": [],
      "limitations": [
        {
          "subject": "El motivo del consumo",
          "reason": "No se sabe por qué el programa necesita tanto.",
          "run_id": null
        }
      ],
      "diagnosis": {
        "level": "confirmed_cause",
        "title": "Un programa está ocupando el procesador",
        "summary": "Un solo programa usa más de la mitad del procesador y deja poco para los demás.",
        "next_steps": [
          "Guardar el trabajo, cerrar ese programa y volver a abrirlo.",
          "Verlo en el Administrador de tareas (Ctrl + Mayús + Esc).",
          "Si vuelve a pasar, actualizar el programa."
        ],
        "ruled_out": [
          "F3",
          "F4",
          "F5",
          "F11",
          "F12",
          "F13",
          "F14",
          "F15"
        ],
        "coverage": "full",
        "severity": "high",
        "severity_reason": "Alto: el equipo está al límite y cuesta usarlo.",
        "fault_area": null,
        "hypothesis_ids": [
          "H1"
        ],
        "detail": "Ha sido el primero en todas las muestras. En las evidencias se ve cuál es.",
        "proof": "El procesador está al límite y ese programa usa más de la mitad.",
        "metrics": [
          {
            "kind": "cpu",
            "name": "Consumo del programa",
            "value": "78 %"
          },
          {
            "kind": "impact",
            "name": "Impacto en el equipo",
            "value": "Alto"
          }
        ]
      },
      "ai": null
    }
  },
  "desactivado": {
    "tareas": {
      "network": "Comprobando router, salida y DNS...",
      "event": "Leyendo eventos de los servicios de red...",
      "system": "Revisando los servicios de red..."
    },
    "investigacion": {
      "id": "desactivado",
      "description": "Ejemplo",
      "incident_type": "connectivity",
      "status": "completed",
      "mode": "rules",
      "source": "simulated",
      "started_at": "2026-12-28T10:24:00Z",
      "finished_at": "2026-12-28T10:24:09.510000Z",
      "runs": [
        {
          "id": "R1",
          "tool": "net.adapters",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 700
        },
        {
          "id": "R2",
          "tool": "net.devices",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00.700000Z",
          "duration_ms": 600
        },
        {
          "id": "R3",
          "tool": "net.ip_config",
          "agent": "network",
          "params": {},
          "status": "empty",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:01.300000Z",
          "duration_ms": 900
        },
        {
          "id": "R4",
          "tool": "net.ping_gateway",
          "agent": "network",
          "params": {},
          "status": "empty",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:02.200000Z",
          "duration_ms": 900
        },
        {
          "id": "R5",
          "tool": "net.neighbors",
          "agent": "network",
          "params": {},
          "status": "empty",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:03.100000Z",
          "duration_ms": 500
        },
        {
          "id": "R6",
          "tool": "net.test_tcp",
          "agent": "network",
          "params": {
            "destination": "1.1.1.1"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:03.600000Z",
          "duration_ms": 403
        },
        {
          "id": "R7",
          "tool": "net.test_tcp",
          "agent": "network",
          "params": {
            "destination": "8.8.8.8"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:04.003000Z",
          "duration_ms": 403
        },
        {
          "id": "R8",
          "tool": "net.resolve_dns",
          "agent": "network",
          "params": {
            "name": "www.microsoft.com"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:04.406000Z",
          "duration_ms": 402
        },
        {
          "id": "R9",
          "tool": "net.resolve_dns",
          "agent": "network",
          "params": {
            "name": "www.google.com"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:04.808000Z",
          "duration_ms": 402
        },
        {
          "id": "R10",
          "tool": "net.proxy",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:05.210000Z",
          "duration_ms": 400
        },
        {
          "id": "R11",
          "tool": "event.service_errors",
          "agent": "event",
          "params": {},
          "status": "empty",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 2400
        },
        {
          "id": "R12",
          "tool": "service.detail",
          "agent": "system",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 2100
        }
      ],
      "facts": [
        {
          "id": "F1",
          "kind": "net.adapter",
          "subject": "Wi-Fi",
          "data": {
            "state": "disabled",
            "slow_cable": false,
            "medium": "wifi",
            "description": "Tarjeta Wi-Fi"
          },
          "category": "network",
          "label": "Adaptador de red",
          "text": "Wi-Fi desactivado",
          "read_from": "Adaptadores de red",
          "relevant": true,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:00.700000Z",
          "occurred_at": null
        },
        {
          "id": "F2",
          "kind": "net.device",
          "subject": "Tarjeta Wi-Fi",
          "data": {
            "problem": 22
          },
          "category": "configuration",
          "label": "Dispositivo de red",
          "text": "Tarjeta Wi-Fi: Windows avisa de un problema (código 22)",
          "read_from": "Dispositivos de Windows",
          "relevant": true,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:01.300000Z",
          "occurred_at": null
        },
        {
          "id": "F3",
          "kind": "net.tcp_connection",
          "subject": "1.1.1.1",
          "data": {
            "status": "error",
            "latency_ms": 3,
            "slow": false
          },
          "category": "network",
          "label": "Salida a internet",
          "text": "No se ha podido conectar con 1.1.1.1",
          "read_from": "Prueba de conexión",
          "relevant": true,
          "run_id": "R6",
          "observed_at": "2026-12-28T10:24:04.003000Z",
          "occurred_at": null
        },
        {
          "id": "F4",
          "kind": "net.tcp_connection",
          "subject": "8.8.8.8",
          "data": {
            "status": "error",
            "latency_ms": 3,
            "slow": false
          },
          "category": "network",
          "label": "Salida a internet",
          "text": "No se ha podido conectar con 8.8.8.8",
          "read_from": "Prueba de conexión",
          "relevant": true,
          "run_id": "R7",
          "observed_at": "2026-12-28T10:24:04.406000Z",
          "occurred_at": null
        },
        {
          "id": "F5",
          "kind": "dns.resolution",
          "subject": "www.microsoft.com",
          "data": {
            "configured": true,
            "servers": [],
            "status": "no_server",
            "latency_ms": 2,
            "slow": false
          },
          "category": "network",
          "label": "DNS configurado",
          "text": "No hay ningún DNS al que preguntar por www.microsoft.com",
          "read_from": "Consulta DNS",
          "relevant": true,
          "run_id": "R8",
          "observed_at": "2026-12-28T10:24:04.808000Z",
          "occurred_at": null
        },
        {
          "id": "F6",
          "kind": "dns.resolution",
          "subject": "www.google.com",
          "data": {
            "configured": true,
            "servers": [],
            "status": "no_server",
            "latency_ms": 2,
            "slow": false
          },
          "category": "network",
          "label": "DNS configurado",
          "text": "No hay ningún DNS al que preguntar por www.google.com",
          "read_from": "Consulta DNS",
          "relevant": true,
          "run_id": "R9",
          "observed_at": "2026-12-28T10:24:05.210000Z",
          "occurred_at": null
        },
        {
          "id": "F7",
          "kind": "net.proxy",
          "subject": "Equipo",
          "data": {
            "enabled": false,
            "status": null,
            "automatic": false
          },
          "category": "configuration",
          "label": "Proxy",
          "text": "No hay ningún proxy",
          "read_from": "Configuración de proxy",
          "relevant": false,
          "run_id": "R10",
          "observed_at": "2026-12-28T10:24:05.610000Z",
          "occurred_at": null
        },
        {
          "id": "F8",
          "kind": "event.no_service_errors",
          "subject": "Servicios de red",
          "data": {},
          "category": "event",
          "label": "Eventos de servicios",
          "text": "Sin errores recientes en los servicios de red",
          "read_from": "Eventos de Windows",
          "relevant": false,
          "run_id": "R11",
          "observed_at": "2026-12-28T10:24:02.400000Z",
          "occurred_at": null
        },
        {
          "id": "F9",
          "kind": "service.all_ok",
          "subject": "Servicios de red",
          "data": {
            "names": [
              "Dhcp",
              "Dnscache",
              "WlanSvc"
            ]
          },
          "category": "configuration",
          "label": "Servicio de Windows",
          "text": "Los servicios de red están como deben",
          "read_from": "Servicios de Windows",
          "relevant": false,
          "run_id": "R12",
          "observed_at": "2026-12-28T10:24:02.100000Z",
          "occurred_at": null
        }
      ],
      "hypotheses": [
        {
          "id": "H1",
          "title": "El adaptador de red está desactivado",
          "origin": "rule",
          "status": "confirmed",
          "confidence": "high",
          "confidence_reason": "Confirmada: ha superado su prueba.",
          "links": [
            {
              "fact_id": "F1",
              "relation": "supports",
              "strength": "strong",
              "rule_id": "C02",
              "explanation": "Está desactivado y no hay otro conectado."
            },
            {
              "fact_id": "F3",
              "relation": "supports",
              "strength": "weak",
              "rule_id": "X07",
              "explanation": "No se puede salir a internet."
            },
            {
              "fact_id": "F4",
              "relation": "supports",
              "strength": "weak",
              "rule_id": "X07",
              "explanation": "No se puede salir a internet."
            }
          ]
        }
      ],
      "pending_checks": [],
      "limitations": [
        {
          "subject": "Quién lo ha desactivado",
          "reason": "Windows no lo indica: puede ser una persona o un programa.",
          "run_id": null
        }
      ],
      "diagnosis": {
        "level": "confirmed_cause",
        "title": "El adaptador de red está desactivado",
        "summary": "El equipo tiene tarjeta de red, pero está apagada en Windows.",
        "next_steps": [
          "Activarlo en Configuración > Red e Internet > Configuración de red avanzada."
        ],
        "ruled_out": [
          "F7",
          "F8",
          "F9"
        ],
        "coverage": "full",
        "severity": "high",
        "severity_reason": "Alto: no hay conexión a internet.",
        "fault_area": null,
        "hypothesis_ids": [
          "H1"
        ],
        "detail": "El adaptador está desactivado y no hay ningún otro conectado.",
        "proof": "es el único adaptador que podía dar conexión.",
        "metrics": [
          {
            "kind": "impact",
            "name": "Impacto en el equipo",
            "value": "Alto"
          }
        ]
      },
      "ai": null
    }
  },
  "desahogado": {
    "tareas": {
      "system": "Midiendo procesador, memoria, disco y programas...",
      "event": "Leyendo errores de disco y bloqueos..."
    },
    "investigacion": {
      "id": "desahogado",
      "description": "Ejemplo",
      "incident_type": "performance",
      "status": "completed",
      "mode": "rules",
      "source": "simulated",
      "started_at": "2026-12-28T10:24:00Z",
      "finished_at": "2026-12-28T10:24:11.400000Z",
      "runs": [
        {
          "id": "R1",
          "tool": "system.load",
          "agent": "system",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 4100
        },
        {
          "id": "R2",
          "tool": "system.processes",
          "agent": "system",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:04.100000Z",
          "duration_ms": 1900
        },
        {
          "id": "R3",
          "tool": "system.disk",
          "agent": "system",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:06Z",
          "duration_ms": 900
        },
        {
          "id": "R4",
          "tool": "system.uptime",
          "agent": "system",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:06.900000Z",
          "duration_ms": 600
        },
        {
          "id": "R5",
          "tool": "event.disk_errors",
          "agent": "event",
          "params": {
            "days": 7
          },
          "status": "empty",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 2300
        },
        {
          "id": "R6",
          "tool": "event.app_hangs",
          "agent": "event",
          "params": {
            "hours": 24
          },
          "status": "empty",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:02.300000Z",
          "duration_ms": 1700
        }
      ],
      "facts": [
        {
          "id": "F1",
          "kind": "cpu.usage",
          "subject": "Procesador",
          "data": {
            "percent": 10,
            "high": false,
            "peak": false
          },
          "category": "metric",
          "label": "Uso del procesador",
          "text": "Procesador al 10 % de media",
          "read_from": "Contadores de rendimiento",
          "relevant": false,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:04.100000Z",
          "occurred_at": null
        },
        {
          "id": "F2",
          "kind": "cpu.queue",
          "subject": "Procesador",
          "data": {
            "waiting": 0,
            "high": false
          },
          "category": "metric",
          "label": "Tareas en espera",
          "text": "0 tareas esperando al procesador",
          "read_from": "Contadores de rendimiento",
          "relevant": false,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:04.100000Z",
          "occurred_at": null
        },
        {
          "id": "F3",
          "kind": "memory.available",
          "subject": "Memoria",
          "data": {
            "free_mb": 8800,
            "total_mb": 16086,
            "low": false,
            "paging": false
          },
          "category": "metric",
          "label": "Memoria libre",
          "text": "8,6 GB libres de 15,7 GB",
          "read_from": "Contadores de rendimiento",
          "relevant": false,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:04.100000Z",
          "occurred_at": null
        },
        {
          "id": "F4",
          "kind": "disk.activity",
          "subject": "Disco",
          "data": {
            "percent": 4,
            "busy": false,
            "queue": false
          },
          "category": "metric",
          "label": "Actividad del disco",
          "text": "Disco ocupado el 4 % del tiempo",
          "read_from": "Contadores de rendimiento",
          "relevant": false,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:04.100000Z",
          "occurred_at": null
        },
        {
          "id": "F5",
          "kind": "disk.latency",
          "subject": "Disco",
          "data": {
            "latency_ms": 1.2,
            "slow": false
          },
          "category": "metric",
          "label": "Respuesta del disco",
          "text": "El disco tarda 1,2 ms de media",
          "read_from": "Contadores de rendimiento",
          "relevant": false,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:04.100000Z",
          "occurred_at": null
        },
        {
          "id": "F6",
          "kind": "process.cpu",
          "subject": "chrome",
          "data": {
            "value": 3.0,
            "leads": true
          },
          "category": "process",
          "label": "Programa que más procesador usa",
          "text": "chrome usa el 3 % del procesador",
          "read_from": "Lista de procesos",
          "relevant": false,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:06Z",
          "occurred_at": null
        },
        {
          "id": "F7",
          "kind": "process.cpu",
          "subject": "Code",
          "data": {
            "value": 2.0,
            "leads": false
          },
          "category": "process",
          "label": "Programa que más procesador usa",
          "text": "Code usa el 2 % del procesador",
          "read_from": "Lista de procesos",
          "relevant": false,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:06Z",
          "occurred_at": null
        },
        {
          "id": "F8",
          "kind": "process.memory",
          "subject": "chrome",
          "data": {
            "value": 1500.0,
            "leads": false
          },
          "category": "process",
          "label": "Programa que más memoria usa",
          "text": "chrome usa 1,5 GB de memoria",
          "read_from": "Lista de procesos",
          "relevant": false,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:06Z",
          "occurred_at": null
        },
        {
          "id": "F9",
          "kind": "process.memory",
          "subject": "Code",
          "data": {
            "value": 900.0,
            "leads": false
          },
          "category": "process",
          "label": "Programa que más memoria usa",
          "text": "Code usa 900 MB de memoria",
          "read_from": "Lista de procesos",
          "relevant": false,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:06Z",
          "occurred_at": null
        },
        {
          "id": "F10",
          "kind": "process.own",
          "subject": "SENTINEL",
          "data": {
            "value": 1.0
          },
          "category": "process",
          "label": "Lo que usa SENTINEL",
          "text": "El análisis usa el 1 % del procesador",
          "read_from": "Lista de procesos",
          "relevant": false,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:06Z",
          "occurred_at": null
        },
        {
          "id": "F11",
          "kind": "disk.space",
          "subject": "C:",
          "data": {
            "free_gb": 312.0,
            "percent": 66,
            "low": false,
            "very_low": false
          },
          "category": "metric",
          "label": "Espacio libre",
          "text": "312 GB libres en C: (66 %)",
          "read_from": "Discos",
          "relevant": false,
          "run_id": "R3",
          "observed_at": "2026-12-28T10:24:06.900000Z",
          "occurred_at": null
        },
        {
          "id": "F12",
          "kind": "disk.health",
          "subject": "Disco SSD",
          "data": {
            "healthy": true,
            "mechanical": false
          },
          "category": "configuration",
          "label": "Salud del disco",
          "text": "Disco SSD: Windows lo ve sano",
          "read_from": "Discos",
          "relevant": false,
          "run_id": "R3",
          "observed_at": "2026-12-28T10:24:06.900000Z",
          "occurred_at": null
        },
        {
          "id": "F13",
          "kind": "system.uptime",
          "subject": "Windows",
          "data": {
            "minutes": 1560,
            "starting": false
          },
          "category": "configuration",
          "label": "Tiempo desde el último reinicio",
          "text": "Windows se reinició hace 1 día",
          "read_from": "Sistema",
          "relevant": false,
          "run_id": "R4",
          "observed_at": "2026-12-28T10:24:07.500000Z",
          "occurred_at": null
        },
        {
          "id": "F14",
          "kind": "event.no_disk_errors",
          "subject": "Discos",
          "data": {},
          "category": "event",
          "label": "Errores de disco",
          "text": "Sin errores de disco en 7 días",
          "read_from": "Eventos de disco",
          "relevant": false,
          "run_id": "R5",
          "observed_at": "2026-12-28T10:24:02.300000Z",
          "occurred_at": null
        },
        {
          "id": "F15",
          "kind": "event.no_app_hangs",
          "subject": "Programas",
          "data": {},
          "category": "event",
          "label": "Programas bloqueados",
          "text": "Ningún programa bloqueado en 24 horas",
          "read_from": "Eventos de programas",
          "relevant": false,
          "run_id": "R6",
          "observed_at": "2026-12-28T10:24:04Z",
          "occurred_at": null
        }
      ],
      "hypotheses": [],
      "pending_checks": [],
      "limitations": [
        {
          "subject": "El momento de la lentitud",
          "reason": "No ocurría durante el análisis, que mide unos segundos.",
          "run_id": null
        }
      ],
      "diagnosis": {
        "level": "ruled_out",
        "title": "Ahora mismo el equipo va desahogado",
        "summary": "Ni el procesador, ni la memoria, ni el disco están al límite en este momento.",
        "next_steps": [
          "Repetir el diagnóstico justo cuando el equipo vaya lento.",
          "Mirar en las evidencias qué programas consumen más.",
          "Si solo va lento internet, elegir el diagnóstico de Conectividad."
        ],
        "ruled_out": [
          "F1",
          "F2",
          "F3",
          "F4",
          "F5",
          "F11",
          "F12",
          "F13",
          "F14",
          "F15"
        ],
        "coverage": "full",
        "severity": null,
        "severity_reason": null,
        "fault_area": null,
        "hypothesis_ids": [],
        "detail": null,
        "proof": null,
        "metrics": []
      },
      "ai": null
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
      "finished_at": "2026-12-28T10:24:14.982000Z",
      "runs": [
        {
          "id": "R1",
          "tool": "net.adapters",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 700
        },
        {
          "id": "R2",
          "tool": "net.devices",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00.700000Z",
          "duration_ms": 600
        },
        {
          "id": "R3",
          "tool": "net.ip_config",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:01.300000Z",
          "duration_ms": 900
        },
        {
          "id": "R4",
          "tool": "net.ping_gateway",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:02.200000Z",
          "duration_ms": 900
        },
        {
          "id": "R5",
          "tool": "net.neighbors",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:03.100000Z",
          "duration_ms": 500
        },
        {
          "id": "R6",
          "tool": "net.test_tcp",
          "agent": "network",
          "params": {
            "destination": "1.1.1.1"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:03.600000Z",
          "duration_ms": 424
        },
        {
          "id": "R7",
          "tool": "net.test_tcp",
          "agent": "network",
          "params": {
            "destination": "8.8.8.8"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:04.024000Z",
          "duration_ms": 427
        },
        {
          "id": "R8",
          "tool": "net.resolve_dns",
          "agent": "network",
          "params": {
            "name": "www.microsoft.com"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:04.451000Z",
          "duration_ms": 2900
        },
        {
          "id": "R9",
          "tool": "net.resolve_dns",
          "agent": "network",
          "params": {
            "name": "www.google.com"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:07.351000Z",
          "duration_ms": 2900
        },
        {
          "id": "R10",
          "tool": "net.resolve_dns",
          "agent": "network",
          "params": {
            "name": "www.google.com",
            "server": "1.1.1.1"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:10.251000Z",
          "duration_ms": 431
        },
        {
          "id": "R11",
          "tool": "net.proxy",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:10.682000Z",
          "duration_ms": 400
        },
        {
          "id": "R12",
          "tool": "event.service_errors",
          "agent": "event",
          "params": {},
          "status": "empty",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 2400
        },
        {
          "id": "R13",
          "tool": "service.detail",
          "agent": "system",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 2100
        }
      ],
      "facts": [
        {
          "id": "F1",
          "kind": "net.adapter",
          "subject": "Wi-Fi",
          "data": {
            "state": "connected",
            "slow_cable": false,
            "medium": "wifi",
            "description": "Tarjeta Wi-Fi"
          },
          "category": "network",
          "label": "Adaptador de red",
          "text": "Wi-Fi conectado",
          "read_from": "Adaptadores de red",
          "relevant": false,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:00.700000Z",
          "occurred_at": null
        },
        {
          "id": "F2",
          "kind": "net.adapter",
          "subject": "Ethernet",
          "data": {
            "state": "disconnected",
            "slow_cable": false,
            "medium": "cable",
            "description": "Tarjeta de cable"
          },
          "category": "network",
          "label": "Adaptador de red",
          "text": "Ethernet sin conexión",
          "read_from": "Adaptadores de red",
          "relevant": false,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:00.700000Z",
          "occurred_at": null
        },
        {
          "id": "F3",
          "kind": "net.device",
          "subject": "Tarjeta Wi-Fi",
          "data": {
            "problem": 0
          },
          "category": "configuration",
          "label": "Dispositivo de red",
          "text": "Tarjeta Wi-Fi: Windows la detecta sin problemas",
          "read_from": "Dispositivos de Windows",
          "relevant": false,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:01.300000Z",
          "occurred_at": null
        },
        {
          "id": "F4",
          "kind": "net.device",
          "subject": "Tarjeta de cable",
          "data": {
            "problem": 0
          },
          "category": "configuration",
          "label": "Dispositivo de red",
          "text": "Tarjeta de cable: Windows la detecta sin problemas",
          "read_from": "Dispositivos de Windows",
          "relevant": false,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:01.300000Z",
          "occurred_at": null
        },
        {
          "id": "F5",
          "kind": "net.ip_address",
          "subject": "Wi-Fi",
          "data": {
            "dhcp": true,
            "addresses": [
              {
                "address": "192.168.1.34",
                "prefix": 24,
                "automatic": false,
                "duplicate": false
              }
            ],
            "dns": [
              "192.168.1.1"
            ]
          },
          "category": "network",
          "label": "Dirección IP",
          "text": "Dirección IP: 192.168.1.34",
          "read_from": "Configuración IP",
          "relevant": false,
          "run_id": "R3",
          "observed_at": "2026-12-28T10:24:02.200000Z",
          "occurred_at": null
        },
        {
          "id": "F6",
          "kind": "net.gateway",
          "subject": "Wi-Fi",
          "data": {
            "gateways": [
              "192.168.1.1"
            ]
          },
          "category": "network",
          "label": "Puerta de enlace",
          "text": "Puerta de enlace: 192.168.1.1",
          "read_from": "Configuración IP",
          "relevant": false,
          "run_id": "R3",
          "observed_at": "2026-12-28T10:24:02.200000Z",
          "occurred_at": null
        },
        {
          "id": "F7",
          "kind": "net.gateway_ping",
          "subject": "192.168.1.1",
          "data": {
            "replied": true,
            "latency_ms": 3,
            "slow": false,
            "lost": 0,
            "sent": 4
          },
          "category": "network",
          "label": "Router",
          "text": "El router responde en 3 ms",
          "read_from": "Prueba con el router",
          "relevant": false,
          "run_id": "R4",
          "observed_at": "2026-12-28T10:24:03.100000Z",
          "occurred_at": null
        },
        {
          "id": "F8",
          "kind": "net.neighbor",
          "subject": "192.168.1.1",
          "data": {
            "seen": "now"
          },
          "category": "network",
          "label": "Router en la red",
          "text": "El router aparece en la red",
          "read_from": "Equipos vecinos",
          "relevant": false,
          "run_id": "R5",
          "observed_at": "2026-12-28T10:24:03.600000Z",
          "occurred_at": null
        },
        {
          "id": "F9",
          "kind": "net.tcp_connection",
          "subject": "1.1.1.1",
          "data": {
            "status": "connected",
            "latency_ms": 24,
            "slow": false
          },
          "category": "network",
          "label": "Salida a internet",
          "text": "1.1.1.1 contesta en 24 ms",
          "read_from": "Prueba de conexión",
          "relevant": false,
          "run_id": "R6",
          "observed_at": "2026-12-28T10:24:04.024000Z",
          "occurred_at": null
        },
        {
          "id": "F10",
          "kind": "net.tcp_connection",
          "subject": "8.8.8.8",
          "data": {
            "status": "connected",
            "latency_ms": 27,
            "slow": false
          },
          "category": "network",
          "label": "Salida a internet",
          "text": "8.8.8.8 contesta en 27 ms",
          "read_from": "Prueba de conexión",
          "relevant": false,
          "run_id": "R7",
          "observed_at": "2026-12-28T10:24:04.451000Z",
          "occurred_at": null
        },
        {
          "id": "F11",
          "kind": "dns.resolution",
          "subject": "www.microsoft.com",
          "data": {
            "configured": true,
            "servers": [
              "192.168.1.1"
            ],
            "status": "timeout",
            "latency_ms": 7100,
            "slow": true
          },
          "category": "network",
          "label": "DNS configurado",
          "text": "El DNS configurado no ha contestado en 7,1 segundos al buscar www.microsoft.com",
          "read_from": "Consulta DNS",
          "relevant": true,
          "run_id": "R8",
          "observed_at": "2026-12-28T10:24:07.351000Z",
          "occurred_at": null
        },
        {
          "id": "F12",
          "kind": "dns.resolution",
          "subject": "www.google.com",
          "data": {
            "configured": true,
            "servers": [
              "192.168.1.1"
            ],
            "status": "timeout",
            "latency_ms": 7100,
            "slow": true
          },
          "category": "network",
          "label": "DNS configurado",
          "text": "El DNS configurado no ha contestado en 7,1 segundos al buscar www.google.com",
          "read_from": "Consulta DNS",
          "relevant": true,
          "run_id": "R9",
          "observed_at": "2026-12-28T10:24:10.251000Z",
          "occurred_at": null
        },
        {
          "id": "F13",
          "kind": "dns.resolution",
          "subject": "www.google.com",
          "data": {
            "configured": false,
            "servers": [
              "1.1.1.1"
            ],
            "status": "resolved",
            "latency_ms": 31,
            "slow": false
          },
          "category": "network",
          "label": "DNS público",
          "text": "El DNS público 1.1.1.1 encuentra www.google.com en 31 ms",
          "read_from": "Consulta DNS",
          "relevant": true,
          "run_id": "R10",
          "observed_at": "2026-12-28T10:24:10.682000Z",
          "occurred_at": null
        },
        {
          "id": "F14",
          "kind": "net.proxy",
          "subject": "Equipo",
          "data": {
            "enabled": false,
            "status": null,
            "automatic": false
          },
          "category": "configuration",
          "label": "Proxy",
          "text": "No hay ningún proxy",
          "read_from": "Configuración de proxy",
          "relevant": false,
          "run_id": "R11",
          "observed_at": "2026-12-28T10:24:11.082000Z",
          "occurred_at": null
        },
        {
          "id": "F15",
          "kind": "event.no_service_errors",
          "subject": "Servicios de red",
          "data": {},
          "category": "event",
          "label": "Eventos de servicios",
          "text": "Sin errores recientes en los servicios de red",
          "read_from": "Eventos de Windows",
          "relevant": false,
          "run_id": "R12",
          "observed_at": "2026-12-28T10:24:02.400000Z",
          "occurred_at": null
        },
        {
          "id": "F16",
          "kind": "service.all_ok",
          "subject": "Servicios de red",
          "data": {
            "names": [
              "Dhcp",
              "Dnscache",
              "WlanSvc"
            ]
          },
          "category": "configuration",
          "label": "Servicio de Windows",
          "text": "Los servicios de red están como deben",
          "read_from": "Servicios de Windows",
          "relevant": false,
          "run_id": "R13",
          "observed_at": "2026-12-28T10:24:02.100000Z",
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
          "confidence_reason": "Confirmada: ha superado su prueba.",
          "links": [
            {
              "fact_id": "F9",
              "relation": "supports",
              "strength": "weak",
              "rule_id": "C18",
              "explanation": "Hay salida: el fallo no es de la línea."
            },
            {
              "fact_id": "F10",
              "relation": "supports",
              "strength": "weak",
              "rule_id": "C18",
              "explanation": "Hay salida: el fallo no es de la línea."
            },
            {
              "fact_id": "F11",
              "relation": "supports",
              "strength": "strong",
              "rule_id": "C19",
              "explanation": "El DNS configurado no encuentra la página."
            },
            {
              "fact_id": "F12",
              "relation": "supports",
              "strength": "strong",
              "rule_id": "C19",
              "explanation": "El DNS configurado no encuentra la página."
            },
            {
              "fact_id": "F13",
              "relation": "supports",
              "strength": "strong",
              "rule_id": "C19",
              "explanation": "Con otro servidor DNS sí se encuentra."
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
          "F3",
          "F4",
          "F5",
          "F6",
          "F7",
          "F8",
          "F9",
          "F10",
          "F14",
          "F15",
          "F16"
        ],
        "coverage": "full",
        "severity": "high",
        "severity_reason": "Alto: impide navegar, aunque el resto del equipo funciona.",
        "fault_area": null,
        "hypothesis_ids": [
          "H1"
        ],
        "detail": "La salida a internet funciona. El DNS configurado no encuentra las páginas.",
        "proof": "con otro servidor DNS, las páginas sí se encuentran.",
        "metrics": [
          {
            "kind": "time",
            "name": "Espera del DNS",
            "value": "7,1 s"
          },
          {
            "kind": "impact",
            "name": "Impacto en el equipo",
            "value": "Alto"
          }
        ]
      },
      "ai": null
    }
  },
  "lenta": {
    "tareas": {
      "network": "Comprobando router, salida y DNS...",
      "event": "Leyendo eventos de los servicios de red...",
      "system": "Revisando los servicios de red..."
    },
    "investigacion": {
      "id": "lenta",
      "description": "Ejemplo",
      "incident_type": "connectivity",
      "status": "completed",
      "mode": "rules",
      "source": "simulated",
      "started_at": "2026-12-28T10:24:00Z",
      "finished_at": "2026-12-28T10:24:16.720000Z",
      "runs": [
        {
          "id": "R1",
          "tool": "net.adapters",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 700
        },
        {
          "id": "R2",
          "tool": "net.devices",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00.700000Z",
          "duration_ms": 600
        },
        {
          "id": "R3",
          "tool": "net.ip_config",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:01.300000Z",
          "duration_ms": 900
        },
        {
          "id": "R4",
          "tool": "net.ping_gateway",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:02.200000Z",
          "duration_ms": 900
        },
        {
          "id": "R5",
          "tool": "net.neighbors",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:03.100000Z",
          "duration_ms": 500
        },
        {
          "id": "R6",
          "tool": "net.test_tcp",
          "agent": "network",
          "params": {
            "destination": "1.1.1.1"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:03.600000Z",
          "duration_ms": 3400
        },
        {
          "id": "R7",
          "tool": "net.test_tcp",
          "agent": "network",
          "params": {
            "destination": "8.8.8.8"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:07Z",
          "duration_ms": 3400
        },
        {
          "id": "R8",
          "tool": "net.resolve_dns",
          "agent": "network",
          "params": {
            "name": "www.microsoft.com"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:10.400000Z",
          "duration_ms": 1040
        },
        {
          "id": "R9",
          "tool": "net.resolve_dns",
          "agent": "network",
          "params": {
            "name": "www.google.com"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:11.440000Z",
          "duration_ms": 980
        },
        {
          "id": "R10",
          "tool": "net.proxy",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:12.420000Z",
          "duration_ms": 400
        },
        {
          "id": "R11",
          "tool": "event.service_errors",
          "agent": "event",
          "params": {},
          "status": "empty",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 2400
        },
        {
          "id": "R12",
          "tool": "service.detail",
          "agent": "system",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 2100
        }
      ],
      "facts": [
        {
          "id": "F1",
          "kind": "net.adapter",
          "subject": "Wi-Fi",
          "data": {
            "state": "connected",
            "slow_cable": false,
            "medium": "wifi",
            "description": "Tarjeta Wi-Fi"
          },
          "category": "network",
          "label": "Adaptador de red",
          "text": "Wi-Fi conectado",
          "read_from": "Adaptadores de red",
          "relevant": false,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:00.700000Z",
          "occurred_at": null
        },
        {
          "id": "F2",
          "kind": "net.adapter",
          "subject": "Ethernet",
          "data": {
            "state": "disconnected",
            "slow_cable": false,
            "medium": "cable",
            "description": "Tarjeta de cable"
          },
          "category": "network",
          "label": "Adaptador de red",
          "text": "Ethernet sin conexión",
          "read_from": "Adaptadores de red",
          "relevant": false,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:00.700000Z",
          "occurred_at": null
        },
        {
          "id": "F3",
          "kind": "net.device",
          "subject": "Tarjeta Wi-Fi",
          "data": {
            "problem": 0
          },
          "category": "configuration",
          "label": "Dispositivo de red",
          "text": "Tarjeta Wi-Fi: Windows la detecta sin problemas",
          "read_from": "Dispositivos de Windows",
          "relevant": false,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:01.300000Z",
          "occurred_at": null
        },
        {
          "id": "F4",
          "kind": "net.device",
          "subject": "Tarjeta de cable",
          "data": {
            "problem": 0
          },
          "category": "configuration",
          "label": "Dispositivo de red",
          "text": "Tarjeta de cable: Windows la detecta sin problemas",
          "read_from": "Dispositivos de Windows",
          "relevant": false,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:01.300000Z",
          "occurred_at": null
        },
        {
          "id": "F5",
          "kind": "net.ip_address",
          "subject": "Wi-Fi",
          "data": {
            "dhcp": true,
            "addresses": [
              {
                "address": "192.168.1.34",
                "prefix": 24,
                "automatic": false,
                "duplicate": false
              }
            ],
            "dns": [
              "192.168.1.1"
            ]
          },
          "category": "network",
          "label": "Dirección IP",
          "text": "Dirección IP: 192.168.1.34",
          "read_from": "Configuración IP",
          "relevant": false,
          "run_id": "R3",
          "observed_at": "2026-12-28T10:24:02.200000Z",
          "occurred_at": null
        },
        {
          "id": "F6",
          "kind": "net.gateway",
          "subject": "Wi-Fi",
          "data": {
            "gateways": [
              "192.168.1.1"
            ]
          },
          "category": "network",
          "label": "Puerta de enlace",
          "text": "Puerta de enlace: 192.168.1.1",
          "read_from": "Configuración IP",
          "relevant": false,
          "run_id": "R3",
          "observed_at": "2026-12-28T10:24:02.200000Z",
          "occurred_at": null
        },
        {
          "id": "F7",
          "kind": "net.gateway_ping",
          "subject": "192.168.1.1",
          "data": {
            "replied": true,
            "latency_ms": 3,
            "slow": false,
            "lost": 0,
            "sent": 4
          },
          "category": "network",
          "label": "Router",
          "text": "El router responde en 3 ms",
          "read_from": "Prueba con el router",
          "relevant": false,
          "run_id": "R4",
          "observed_at": "2026-12-28T10:24:03.100000Z",
          "occurred_at": null
        },
        {
          "id": "F8",
          "kind": "net.neighbor",
          "subject": "192.168.1.1",
          "data": {
            "seen": "now"
          },
          "category": "network",
          "label": "Router en la red",
          "text": "El router aparece en la red",
          "read_from": "Equipos vecinos",
          "relevant": false,
          "run_id": "R5",
          "observed_at": "2026-12-28T10:24:03.600000Z",
          "occurred_at": null
        },
        {
          "id": "F9",
          "kind": "net.tcp_connection",
          "subject": "1.1.1.1",
          "data": {
            "status": "connected",
            "latency_ms": 5200,
            "slow": true
          },
          "category": "network",
          "label": "Salida a internet",
          "text": "1.1.1.1 contesta en 5,2 segundos",
          "read_from": "Prueba de conexión",
          "relevant": true,
          "run_id": "R6",
          "observed_at": "2026-12-28T10:24:07Z",
          "occurred_at": null
        },
        {
          "id": "F10",
          "kind": "net.tcp_connection",
          "subject": "8.8.8.8",
          "data": {
            "status": "connected",
            "latency_ms": 4700,
            "slow": true
          },
          "category": "network",
          "label": "Salida a internet",
          "text": "8.8.8.8 contesta en 4,7 segundos",
          "read_from": "Prueba de conexión",
          "relevant": true,
          "run_id": "R7",
          "observed_at": "2026-12-28T10:24:10.400000Z",
          "occurred_at": null
        },
        {
          "id": "F11",
          "kind": "dns.resolution",
          "subject": "www.microsoft.com",
          "data": {
            "configured": true,
            "servers": [
              "192.168.1.1"
            ],
            "status": "resolved",
            "latency_ms": 640,
            "slow": false
          },
          "category": "network",
          "label": "DNS configurado",
          "text": "El DNS configurado encuentra www.microsoft.com en 640 ms",
          "read_from": "Consulta DNS",
          "relevant": false,
          "run_id": "R8",
          "observed_at": "2026-12-28T10:24:11.440000Z",
          "occurred_at": null
        },
        {
          "id": "F12",
          "kind": "dns.resolution",
          "subject": "www.google.com",
          "data": {
            "configured": true,
            "servers": [
              "192.168.1.1"
            ],
            "status": "resolved",
            "latency_ms": 580,
            "slow": false
          },
          "category": "network",
          "label": "DNS configurado",
          "text": "El DNS configurado encuentra www.google.com en 580 ms",
          "read_from": "Consulta DNS",
          "relevant": false,
          "run_id": "R9",
          "observed_at": "2026-12-28T10:24:12.420000Z",
          "occurred_at": null
        },
        {
          "id": "F13",
          "kind": "net.proxy",
          "subject": "Equipo",
          "data": {
            "enabled": false,
            "status": null,
            "automatic": false
          },
          "category": "configuration",
          "label": "Proxy",
          "text": "No hay ningún proxy",
          "read_from": "Configuración de proxy",
          "relevant": false,
          "run_id": "R10",
          "observed_at": "2026-12-28T10:24:12.820000Z",
          "occurred_at": null
        },
        {
          "id": "F14",
          "kind": "event.no_service_errors",
          "subject": "Servicios de red",
          "data": {},
          "category": "event",
          "label": "Eventos de servicios",
          "text": "Sin errores recientes en los servicios de red",
          "read_from": "Eventos de Windows",
          "relevant": false,
          "run_id": "R11",
          "observed_at": "2026-12-28T10:24:02.400000Z",
          "occurred_at": null
        },
        {
          "id": "F15",
          "kind": "service.all_ok",
          "subject": "Servicios de red",
          "data": {
            "names": [
              "Dhcp",
              "Dnscache",
              "WlanSvc"
            ]
          },
          "category": "configuration",
          "label": "Servicio de Windows",
          "text": "Los servicios de red están como deben",
          "read_from": "Servicios de Windows",
          "relevant": false,
          "run_id": "R12",
          "observed_at": "2026-12-28T10:24:02.100000Z",
          "occurred_at": null
        }
      ],
      "hypotheses": [
        {
          "id": "H1",
          "title": "La salida a internet va muy lenta",
          "origin": "rule",
          "status": "supported",
          "confidence": "medium",
          "confidence_reason": "Media: encaja con lo que se ve, falta la prueba.",
          "links": [
            {
              "fact_id": "F9",
              "relation": "supports",
              "strength": "medium",
              "rule_id": "C35",
              "explanation": "Tarda más de un segundo en contestar."
            },
            {
              "fact_id": "F10",
              "relation": "supports",
              "strength": "medium",
              "rule_id": "C35",
              "explanation": "Tarda más de un segundo en contestar."
            }
          ]
        }
      ],
      "pending_checks": [
        {
          "hypothesis_id": "H1",
          "description": "repetirlo sin nadie más usando la conexión.",
          "tool": null
        }
      ],
      "limitations": [
        {
          "subject": "El motivo de la lentitud",
          "reason": "No se sabe si es la línea o alguien que la está ocupando.",
          "run_id": null
        }
      ],
      "diagnosis": {
        "level": "probable_cause",
        "title": "La salida a internet va muy lenta",
        "summary": "Hay conexión, pero los destinos de internet tardan demasiado en contestar.",
        "next_steps": [
          "Parar descargas, vídeos y copias en la nube, y repetir el diagnóstico.",
          "Reiniciar el router y esperar unos minutos.",
          "Si continúa, avisar al proveedor de internet."
        ],
        "ruled_out": [
          "F1",
          "F3",
          "F4",
          "F5",
          "F6",
          "F7",
          "F8",
          "F11",
          "F12",
          "F13",
          "F14",
          "F15"
        ],
        "coverage": "full",
        "severity": "moderate",
        "severity_reason": "Moderado: la conexión va lenta, pero no está cortada.",
        "fault_area": null,
        "hypothesis_ids": [
          "H1"
        ],
        "detail": "Los destinos de internet contestan, pero mucho más tarde de lo normal.",
        "proof": null,
        "metrics": [
          {
            "kind": "time",
            "name": "Respuesta de internet",
            "value": "5,2 s"
          },
          {
            "kind": "impact",
            "name": "Impacto en el equipo",
            "value": "Medio"
          }
        ]
      },
      "ai": null
    }
  },
  "memoria": {
    "tareas": {
      "system": "Midiendo procesador, memoria, disco y programas...",
      "event": "Leyendo errores de disco y bloqueos..."
    },
    "investigacion": {
      "id": "memoria",
      "description": "Ejemplo",
      "incident_type": "performance",
      "status": "completed",
      "mode": "rules",
      "source": "simulated",
      "started_at": "2026-12-28T10:24:00Z",
      "finished_at": "2026-12-28T10:24:11.400000Z",
      "runs": [
        {
          "id": "R1",
          "tool": "system.load",
          "agent": "system",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 4100
        },
        {
          "id": "R2",
          "tool": "system.processes",
          "agent": "system",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:04.100000Z",
          "duration_ms": 1900
        },
        {
          "id": "R3",
          "tool": "system.disk",
          "agent": "system",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:06Z",
          "duration_ms": 900
        },
        {
          "id": "R4",
          "tool": "system.uptime",
          "agent": "system",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:06.900000Z",
          "duration_ms": 600
        },
        {
          "id": "R5",
          "tool": "event.disk_errors",
          "agent": "event",
          "params": {
            "days": 7
          },
          "status": "empty",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 2300
        },
        {
          "id": "R6",
          "tool": "event.app_hangs",
          "agent": "event",
          "params": {
            "hours": 24
          },
          "status": "empty",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:02.300000Z",
          "duration_ms": 1700
        }
      ],
      "facts": [
        {
          "id": "F1",
          "kind": "cpu.usage",
          "subject": "Procesador",
          "data": {
            "percent": 32,
            "high": false,
            "peak": false
          },
          "category": "metric",
          "label": "Uso del procesador",
          "text": "Procesador al 32 % de media",
          "read_from": "Contadores de rendimiento",
          "relevant": false,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:04.100000Z",
          "occurred_at": null
        },
        {
          "id": "F2",
          "kind": "cpu.queue",
          "subject": "Procesador",
          "data": {
            "waiting": 2,
            "high": false
          },
          "category": "metric",
          "label": "Tareas en espera",
          "text": "2 tareas esperando al procesador",
          "read_from": "Contadores de rendimiento",
          "relevant": false,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:04.100000Z",
          "occurred_at": null
        },
        {
          "id": "F3",
          "kind": "memory.available",
          "subject": "Memoria",
          "data": {
            "free_mb": 1100,
            "total_mb": 16086,
            "low": true,
            "paging": true
          },
          "category": "metric",
          "label": "Memoria libre",
          "text": "1,1 GB libres de 15,7 GB",
          "read_from": "Contadores de rendimiento",
          "relevant": true,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:04.100000Z",
          "occurred_at": null
        },
        {
          "id": "F4",
          "kind": "disk.activity",
          "subject": "Disco",
          "data": {
            "percent": 22,
            "busy": false,
            "queue": false
          },
          "category": "metric",
          "label": "Actividad del disco",
          "text": "Disco ocupado el 22 % del tiempo",
          "read_from": "Contadores de rendimiento",
          "relevant": false,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:04.100000Z",
          "occurred_at": null
        },
        {
          "id": "F5",
          "kind": "disk.latency",
          "subject": "Disco",
          "data": {
            "latency_ms": 1.2,
            "slow": false
          },
          "category": "metric",
          "label": "Respuesta del disco",
          "text": "El disco tarda 1,2 ms de media",
          "read_from": "Contadores de rendimiento",
          "relevant": false,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:04.100000Z",
          "occurred_at": null
        },
        {
          "id": "F6",
          "kind": "process.cpu",
          "subject": "chrome",
          "data": {
            "value": 9.0,
            "leads": true
          },
          "category": "process",
          "label": "Programa que más procesador usa",
          "text": "chrome usa el 9 % del procesador",
          "read_from": "Lista de procesos",
          "relevant": false,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:06Z",
          "occurred_at": null
        },
        {
          "id": "F7",
          "kind": "process.cpu",
          "subject": "Teams",
          "data": {
            "value": 4.0,
            "leads": false
          },
          "category": "process",
          "label": "Programa que más procesador usa",
          "text": "Teams usa el 4 % del procesador",
          "read_from": "Lista de procesos",
          "relevant": false,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:06Z",
          "occurred_at": null
        },
        {
          "id": "F8",
          "kind": "process.memory",
          "subject": "chrome",
          "data": {
            "value": 6350.0,
            "leads": false
          },
          "category": "process",
          "label": "Programa que más memoria usa",
          "text": "chrome usa 6,2 GB de memoria",
          "read_from": "Lista de procesos",
          "relevant": true,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:06Z",
          "occurred_at": null
        },
        {
          "id": "F9",
          "kind": "process.memory",
          "subject": "Teams",
          "data": {
            "value": 1400.0,
            "leads": false
          },
          "category": "process",
          "label": "Programa que más memoria usa",
          "text": "Teams usa 1,4 GB de memoria",
          "read_from": "Lista de procesos",
          "relevant": false,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:06Z",
          "occurred_at": null
        },
        {
          "id": "F10",
          "kind": "process.disk",
          "subject": "chrome",
          "data": {
            "value": 1.5,
            "leads": false
          },
          "category": "process",
          "label": "Programa que más disco usa",
          "text": "chrome usa 1,5 MB por segundo",
          "read_from": "Lista de procesos",
          "relevant": false,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:06Z",
          "occurred_at": null
        },
        {
          "id": "F11",
          "kind": "process.own",
          "subject": "SENTINEL",
          "data": {
            "value": 1.0
          },
          "category": "process",
          "label": "Lo que usa SENTINEL",
          "text": "El análisis usa el 1 % del procesador",
          "read_from": "Lista de procesos",
          "relevant": false,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:06Z",
          "occurred_at": null
        },
        {
          "id": "F12",
          "kind": "disk.space",
          "subject": "C:",
          "data": {
            "free_gb": 312.0,
            "percent": 66,
            "low": false,
            "very_low": false
          },
          "category": "metric",
          "label": "Espacio libre",
          "text": "312 GB libres en C: (66 %)",
          "read_from": "Discos",
          "relevant": false,
          "run_id": "R3",
          "observed_at": "2026-12-28T10:24:06.900000Z",
          "occurred_at": null
        },
        {
          "id": "F13",
          "kind": "disk.health",
          "subject": "Disco SSD",
          "data": {
            "healthy": true,
            "mechanical": false
          },
          "category": "configuration",
          "label": "Salud del disco",
          "text": "Disco SSD: Windows lo ve sano",
          "read_from": "Discos",
          "relevant": false,
          "run_id": "R3",
          "observed_at": "2026-12-28T10:24:06.900000Z",
          "occurred_at": null
        },
        {
          "id": "F14",
          "kind": "system.uptime",
          "subject": "Windows",
          "data": {
            "minutes": 1560,
            "starting": false
          },
          "category": "configuration",
          "label": "Tiempo desde el último reinicio",
          "text": "Windows se reinició hace 1 día",
          "read_from": "Sistema",
          "relevant": false,
          "run_id": "R4",
          "observed_at": "2026-12-28T10:24:07.500000Z",
          "occurred_at": null
        },
        {
          "id": "F15",
          "kind": "event.no_disk_errors",
          "subject": "Discos",
          "data": {},
          "category": "event",
          "label": "Errores de disco",
          "text": "Sin errores de disco en 7 días",
          "read_from": "Eventos de disco",
          "relevant": false,
          "run_id": "R5",
          "observed_at": "2026-12-28T10:24:02.300000Z",
          "occurred_at": null
        },
        {
          "id": "F16",
          "kind": "event.no_app_hangs",
          "subject": "Programas",
          "data": {},
          "category": "event",
          "label": "Programas bloqueados",
          "text": "Ningún programa bloqueado en 24 horas",
          "read_from": "Eventos de programas",
          "relevant": false,
          "run_id": "R6",
          "observed_at": "2026-12-28T10:24:04Z",
          "occurred_at": null
        }
      ],
      "hypotheses": [
        {
          "id": "H1",
          "title": "Queda muy poca memoria libre",
          "origin": "rule",
          "status": "confirmed",
          "confidence": "high",
          "confidence_reason": "Confirmada: ha superado su prueba.",
          "links": [
            {
              "fact_id": "F3",
              "relation": "supports",
              "strength": "strong",
              "rule_id": "R08",
              "explanation": "Queda menos del 10 % libre."
            },
            {
              "fact_id": "F8",
              "relation": "supports",
              "strength": "medium",
              "rule_id": "R08",
              "explanation": "Ocupa una parte muy grande."
            }
          ]
        }
      ],
      "pending_checks": [],
      "limitations": [],
      "diagnosis": {
        "level": "confirmed_cause",
        "title": "Queda muy poca memoria libre",
        "summary": "Los programas abiertos ocupan casi toda la memoria del equipo.",
        "next_steps": [
          "Cerrar los programas y las pestañas que no se estén usando.",
          "Empezar por los que más memoria usan: salen en las evidencias.",
          "Si pasa a menudo, valorar ampliar la memoria."
        ],
        "ruled_out": [
          "F1",
          "F2",
          "F4",
          "F5",
          "F12",
          "F13",
          "F14",
          "F15",
          "F16"
        ],
        "coverage": "full",
        "severity": "high",
        "severity_reason": "Alto: el equipo está al límite y cuesta usarlo.",
        "fault_area": null,
        "hypothesis_ids": [
          "H1"
        ],
        "detail": "Cuando se acaba, Windows usa el disco en su lugar, que es mucho más lento.",
        "proof": "No queda memoria y Windows está usando el disco en su lugar.",
        "metrics": [
          {
            "kind": "cpu",
            "name": "Memoria libre",
            "value": "7 %"
          },
          {
            "kind": "impact",
            "name": "Impacto en el equipo",
            "value": "Alto"
          }
        ]
      },
      "ai": null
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
      "finished_at": "2026-12-28T10:24:23.400000Z",
      "runs": [
        {
          "id": "R1",
          "tool": "net.adapters",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 700
        },
        {
          "id": "R2",
          "tool": "net.devices",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00.700000Z",
          "duration_ms": 600
        },
        {
          "id": "R3",
          "tool": "net.ip_config",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:01.300000Z",
          "duration_ms": 900
        },
        {
          "id": "R4",
          "tool": "net.ping_gateway",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:02.200000Z",
          "duration_ms": 900
        },
        {
          "id": "R5",
          "tool": "net.neighbors",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:03.100000Z",
          "duration_ms": 500
        },
        {
          "id": "R6",
          "tool": "net.test_tcp",
          "agent": "network",
          "params": {
            "destination": "1.1.1.1"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:03.600000Z",
          "duration_ms": 3400
        },
        {
          "id": "R7",
          "tool": "net.test_tcp",
          "agent": "network",
          "params": {
            "destination": "8.8.8.8"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:07Z",
          "duration_ms": 3400
        },
        {
          "id": "R8",
          "tool": "net.resolve_dns",
          "agent": "network",
          "params": {
            "name": "www.microsoft.com"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:10.400000Z",
          "duration_ms": 2900
        },
        {
          "id": "R9",
          "tool": "net.resolve_dns",
          "agent": "network",
          "params": {
            "name": "www.google.com"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:13.300000Z",
          "duration_ms": 2900
        },
        {
          "id": "R10",
          "tool": "net.resolve_dns",
          "agent": "network",
          "params": {
            "name": "www.google.com",
            "server": "1.1.1.1"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:16.200000Z",
          "duration_ms": 2900
        },
        {
          "id": "R11",
          "tool": "net.proxy",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:19.100000Z",
          "duration_ms": 400
        },
        {
          "id": "R12",
          "tool": "event.service_errors",
          "agent": "event",
          "params": {},
          "status": "empty",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 2400
        },
        {
          "id": "R13",
          "tool": "service.detail",
          "agent": "system",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 2100
        }
      ],
      "facts": [
        {
          "id": "F1",
          "kind": "net.adapter",
          "subject": "Wi-Fi",
          "data": {
            "state": "connected",
            "slow_cable": false,
            "medium": "wifi",
            "description": "Tarjeta Wi-Fi"
          },
          "category": "network",
          "label": "Adaptador de red",
          "text": "Wi-Fi conectado",
          "read_from": "Adaptadores de red",
          "relevant": false,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:00.700000Z",
          "occurred_at": null
        },
        {
          "id": "F2",
          "kind": "net.adapter",
          "subject": "Ethernet",
          "data": {
            "state": "disconnected",
            "slow_cable": false,
            "medium": "cable",
            "description": "Tarjeta de cable"
          },
          "category": "network",
          "label": "Adaptador de red",
          "text": "Ethernet sin conexión",
          "read_from": "Adaptadores de red",
          "relevant": false,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:00.700000Z",
          "occurred_at": null
        },
        {
          "id": "F3",
          "kind": "net.device",
          "subject": "Tarjeta Wi-Fi",
          "data": {
            "problem": 0
          },
          "category": "configuration",
          "label": "Dispositivo de red",
          "text": "Tarjeta Wi-Fi: Windows la detecta sin problemas",
          "read_from": "Dispositivos de Windows",
          "relevant": false,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:01.300000Z",
          "occurred_at": null
        },
        {
          "id": "F4",
          "kind": "net.device",
          "subject": "Tarjeta de cable",
          "data": {
            "problem": 0
          },
          "category": "configuration",
          "label": "Dispositivo de red",
          "text": "Tarjeta de cable: Windows la detecta sin problemas",
          "read_from": "Dispositivos de Windows",
          "relevant": false,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:01.300000Z",
          "occurred_at": null
        },
        {
          "id": "F5",
          "kind": "net.ip_address",
          "subject": "Wi-Fi",
          "data": {
            "dhcp": true,
            "addresses": [
              {
                "address": "192.168.1.34",
                "prefix": 24,
                "automatic": false,
                "duplicate": false
              }
            ],
            "dns": [
              "192.168.1.1"
            ]
          },
          "category": "network",
          "label": "Dirección IP",
          "text": "Dirección IP: 192.168.1.34",
          "read_from": "Configuración IP",
          "relevant": false,
          "run_id": "R3",
          "observed_at": "2026-12-28T10:24:02.200000Z",
          "occurred_at": null
        },
        {
          "id": "F6",
          "kind": "net.gateway",
          "subject": "Wi-Fi",
          "data": {
            "gateways": [
              "192.168.1.1"
            ]
          },
          "category": "network",
          "label": "Puerta de enlace",
          "text": "Puerta de enlace: 192.168.1.1",
          "read_from": "Configuración IP",
          "relevant": false,
          "run_id": "R3",
          "observed_at": "2026-12-28T10:24:02.200000Z",
          "occurred_at": null
        },
        {
          "id": "F7",
          "kind": "net.gateway_ping",
          "subject": "192.168.1.1",
          "data": {
            "replied": true,
            "latency_ms": 3,
            "slow": false,
            "lost": 0,
            "sent": 4
          },
          "category": "network",
          "label": "Router",
          "text": "El router responde en 3 ms",
          "read_from": "Prueba con el router",
          "relevant": false,
          "run_id": "R4",
          "observed_at": "2026-12-28T10:24:03.100000Z",
          "occurred_at": null
        },
        {
          "id": "F8",
          "kind": "net.neighbor",
          "subject": "192.168.1.1",
          "data": {
            "seen": "now"
          },
          "category": "network",
          "label": "Router en la red",
          "text": "El router aparece en la red",
          "read_from": "Equipos vecinos",
          "relevant": false,
          "run_id": "R5",
          "observed_at": "2026-12-28T10:24:03.600000Z",
          "occurred_at": null
        },
        {
          "id": "F9",
          "kind": "net.tcp_connection",
          "subject": "1.1.1.1",
          "data": {
            "status": "timeout",
            "latency_ms": 8000,
            "slow": true
          },
          "category": "network",
          "label": "Salida a internet",
          "text": "1.1.1.1 no ha contestado en 8 segundos",
          "read_from": "Prueba de conexión",
          "relevant": true,
          "run_id": "R6",
          "observed_at": "2026-12-28T10:24:07Z",
          "occurred_at": null
        },
        {
          "id": "F10",
          "kind": "net.tcp_connection",
          "subject": "8.8.8.8",
          "data": {
            "status": "timeout",
            "latency_ms": 8000,
            "slow": true
          },
          "category": "network",
          "label": "Salida a internet",
          "text": "8.8.8.8 no ha contestado en 8 segundos",
          "read_from": "Prueba de conexión",
          "relevant": true,
          "run_id": "R7",
          "observed_at": "2026-12-28T10:24:10.400000Z",
          "occurred_at": null
        },
        {
          "id": "F11",
          "kind": "dns.resolution",
          "subject": "www.microsoft.com",
          "data": {
            "configured": true,
            "servers": [
              "192.168.1.1"
            ],
            "status": "timeout",
            "latency_ms": 7100,
            "slow": true
          },
          "category": "network",
          "label": "DNS configurado",
          "text": "El DNS configurado no ha contestado en 7,1 segundos al buscar www.microsoft.com",
          "read_from": "Consulta DNS",
          "relevant": true,
          "run_id": "R8",
          "observed_at": "2026-12-28T10:24:13.300000Z",
          "occurred_at": null
        },
        {
          "id": "F12",
          "kind": "dns.resolution",
          "subject": "www.google.com",
          "data": {
            "configured": true,
            "servers": [
              "192.168.1.1"
            ],
            "status": "timeout",
            "latency_ms": 7100,
            "slow": true
          },
          "category": "network",
          "label": "DNS configurado",
          "text": "El DNS configurado no ha contestado en 7,1 segundos al buscar www.google.com",
          "read_from": "Consulta DNS",
          "relevant": true,
          "run_id": "R9",
          "observed_at": "2026-12-28T10:24:16.200000Z",
          "occurred_at": null
        },
        {
          "id": "F13",
          "kind": "dns.resolution",
          "subject": "www.google.com",
          "data": {
            "configured": false,
            "servers": [
              "1.1.1.1"
            ],
            "status": "timeout",
            "latency_ms": 7100,
            "slow": true
          },
          "category": "network",
          "label": "DNS público",
          "text": "El DNS público 1.1.1.1 no ha contestado en 7,1 segundos al buscar www.google.com",
          "read_from": "Consulta DNS",
          "relevant": false,
          "run_id": "R10",
          "observed_at": "2026-12-28T10:24:19.100000Z",
          "occurred_at": null
        },
        {
          "id": "F14",
          "kind": "net.proxy",
          "subject": "Equipo",
          "data": {
            "enabled": false,
            "status": null,
            "automatic": false
          },
          "category": "configuration",
          "label": "Proxy",
          "text": "No hay ningún proxy",
          "read_from": "Configuración de proxy",
          "relevant": false,
          "run_id": "R11",
          "observed_at": "2026-12-28T10:24:19.500000Z",
          "occurred_at": null
        },
        {
          "id": "F15",
          "kind": "event.no_service_errors",
          "subject": "Servicios de red",
          "data": {},
          "category": "event",
          "label": "Eventos de servicios",
          "text": "Sin errores recientes en los servicios de red",
          "read_from": "Eventos de Windows",
          "relevant": false,
          "run_id": "R12",
          "observed_at": "2026-12-28T10:24:02.400000Z",
          "occurred_at": null
        },
        {
          "id": "F16",
          "kind": "service.all_ok",
          "subject": "Servicios de red",
          "data": {
            "names": [
              "Dhcp",
              "Dnscache",
              "WlanSvc"
            ]
          },
          "category": "configuration",
          "label": "Servicio de Windows",
          "text": "Los servicios de red están como deben",
          "read_from": "Servicios de Windows",
          "relevant": false,
          "run_id": "R13",
          "observed_at": "2026-12-28T10:24:02.100000Z",
          "occurred_at": null
        }
      ],
      "hypotheses": [
        {
          "id": "H1",
          "title": "El fallo está fuera de tu equipo",
          "origin": "rule",
          "status": "supported",
          "confidence": "high",
          "confidence_reason": "Alta: la apoyan varias comprobaciones distintas.",
          "links": [
            {
              "fact_id": "F9",
              "relation": "supports",
              "strength": "strong",
              "rule_id": "C17",
              "explanation": "Desde el router no se llega a este destino."
            },
            {
              "fact_id": "F10",
              "relation": "supports",
              "strength": "strong",
              "rule_id": "C17",
              "explanation": "Desde el router no se llega a este destino."
            },
            {
              "fact_id": "F7",
              "relation": "supports",
              "strength": "weak",
              "rule_id": "C17",
              "explanation": "El equipo sí llega hasta el router."
            },
            {
              "fact_id": "F8",
              "relation": "supports",
              "strength": "weak",
              "rule_id": "C17",
              "explanation": "El equipo sí llega hasta el router."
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
          "F3",
          "F4",
          "F5",
          "F6",
          "F7",
          "F8",
          "F14",
          "F15",
          "F16"
        ],
        "coverage": "full",
        "severity": "high",
        "severity_reason": "Alto: no hay conexión a internet.",
        "fault_area": "Router o proveedor de internet",
        "hypothesis_ids": [],
        "detail": null,
        "proof": null,
        "metrics": []
      },
      "ai": null
    }
  },
  "proxy": {
    "tareas": {
      "network": "Comprobando router, salida y DNS...",
      "event": "Leyendo eventos de los servicios de red...",
      "system": "Revisando los servicios de red..."
    },
    "investigacion": {
      "id": "proxy",
      "description": "Ejemplo",
      "incident_type": "connectivity",
      "status": "completed",
      "mode": "rules",
      "source": "simulated",
      "started_at": "2026-12-28T10:24:00Z",
      "finished_at": "2026-12-28T10:24:09.590000Z",
      "runs": [
        {
          "id": "R1",
          "tool": "net.adapters",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 700
        },
        {
          "id": "R2",
          "tool": "net.devices",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00.700000Z",
          "duration_ms": 600
        },
        {
          "id": "R3",
          "tool": "net.ip_config",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:01.300000Z",
          "duration_ms": 900
        },
        {
          "id": "R4",
          "tool": "net.ping_gateway",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:02.200000Z",
          "duration_ms": 900
        },
        {
          "id": "R5",
          "tool": "net.neighbors",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:03.100000Z",
          "duration_ms": 500
        },
        {
          "id": "R6",
          "tool": "net.test_tcp",
          "agent": "network",
          "params": {
            "destination": "1.1.1.1"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:03.600000Z",
          "duration_ms": 424
        },
        {
          "id": "R7",
          "tool": "net.test_tcp",
          "agent": "network",
          "params": {
            "destination": "8.8.8.8"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:04.024000Z",
          "duration_ms": 427
        },
        {
          "id": "R8",
          "tool": "net.resolve_dns",
          "agent": "network",
          "params": {
            "name": "www.microsoft.com"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:04.451000Z",
          "duration_ms": 418
        },
        {
          "id": "R9",
          "tool": "net.resolve_dns",
          "agent": "network",
          "params": {
            "name": "www.google.com"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:04.869000Z",
          "duration_ms": 421
        },
        {
          "id": "R10",
          "tool": "net.proxy",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:05.290000Z",
          "duration_ms": 400
        },
        {
          "id": "R11",
          "tool": "event.service_errors",
          "agent": "event",
          "params": {},
          "status": "empty",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 2400
        },
        {
          "id": "R12",
          "tool": "service.detail",
          "agent": "system",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 2100
        }
      ],
      "facts": [
        {
          "id": "F1",
          "kind": "net.adapter",
          "subject": "Wi-Fi",
          "data": {
            "state": "connected",
            "slow_cable": false,
            "medium": "wifi",
            "description": "Tarjeta Wi-Fi"
          },
          "category": "network",
          "label": "Adaptador de red",
          "text": "Wi-Fi conectado",
          "read_from": "Adaptadores de red",
          "relevant": false,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:00.700000Z",
          "occurred_at": null
        },
        {
          "id": "F2",
          "kind": "net.adapter",
          "subject": "Ethernet",
          "data": {
            "state": "disconnected",
            "slow_cable": false,
            "medium": "cable",
            "description": "Tarjeta de cable"
          },
          "category": "network",
          "label": "Adaptador de red",
          "text": "Ethernet sin conexión",
          "read_from": "Adaptadores de red",
          "relevant": false,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:00.700000Z",
          "occurred_at": null
        },
        {
          "id": "F3",
          "kind": "net.device",
          "subject": "Tarjeta Wi-Fi",
          "data": {
            "problem": 0
          },
          "category": "configuration",
          "label": "Dispositivo de red",
          "text": "Tarjeta Wi-Fi: Windows la detecta sin problemas",
          "read_from": "Dispositivos de Windows",
          "relevant": false,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:01.300000Z",
          "occurred_at": null
        },
        {
          "id": "F4",
          "kind": "net.device",
          "subject": "Tarjeta de cable",
          "data": {
            "problem": 0
          },
          "category": "configuration",
          "label": "Dispositivo de red",
          "text": "Tarjeta de cable: Windows la detecta sin problemas",
          "read_from": "Dispositivos de Windows",
          "relevant": false,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:01.300000Z",
          "occurred_at": null
        },
        {
          "id": "F5",
          "kind": "net.ip_address",
          "subject": "Wi-Fi",
          "data": {
            "dhcp": true,
            "addresses": [
              {
                "address": "192.168.1.34",
                "prefix": 24,
                "automatic": false,
                "duplicate": false
              }
            ],
            "dns": [
              "192.168.1.1"
            ]
          },
          "category": "network",
          "label": "Dirección IP",
          "text": "Dirección IP: 192.168.1.34",
          "read_from": "Configuración IP",
          "relevant": false,
          "run_id": "R3",
          "observed_at": "2026-12-28T10:24:02.200000Z",
          "occurred_at": null
        },
        {
          "id": "F6",
          "kind": "net.gateway",
          "subject": "Wi-Fi",
          "data": {
            "gateways": [
              "192.168.1.1"
            ]
          },
          "category": "network",
          "label": "Puerta de enlace",
          "text": "Puerta de enlace: 192.168.1.1",
          "read_from": "Configuración IP",
          "relevant": false,
          "run_id": "R3",
          "observed_at": "2026-12-28T10:24:02.200000Z",
          "occurred_at": null
        },
        {
          "id": "F7",
          "kind": "net.gateway_ping",
          "subject": "192.168.1.1",
          "data": {
            "replied": true,
            "latency_ms": 3,
            "slow": false,
            "lost": 0,
            "sent": 4
          },
          "category": "network",
          "label": "Router",
          "text": "El router responde en 3 ms",
          "read_from": "Prueba con el router",
          "relevant": false,
          "run_id": "R4",
          "observed_at": "2026-12-28T10:24:03.100000Z",
          "occurred_at": null
        },
        {
          "id": "F8",
          "kind": "net.neighbor",
          "subject": "192.168.1.1",
          "data": {
            "seen": "now"
          },
          "category": "network",
          "label": "Router en la red",
          "text": "El router aparece en la red",
          "read_from": "Equipos vecinos",
          "relevant": false,
          "run_id": "R5",
          "observed_at": "2026-12-28T10:24:03.600000Z",
          "occurred_at": null
        },
        {
          "id": "F9",
          "kind": "net.tcp_connection",
          "subject": "1.1.1.1",
          "data": {
            "status": "connected",
            "latency_ms": 24,
            "slow": false
          },
          "category": "network",
          "label": "Salida a internet",
          "text": "1.1.1.1 contesta en 24 ms",
          "read_from": "Prueba de conexión",
          "relevant": true,
          "run_id": "R6",
          "observed_at": "2026-12-28T10:24:04.024000Z",
          "occurred_at": null
        },
        {
          "id": "F10",
          "kind": "net.tcp_connection",
          "subject": "8.8.8.8",
          "data": {
            "status": "connected",
            "latency_ms": 27,
            "slow": false
          },
          "category": "network",
          "label": "Salida a internet",
          "text": "8.8.8.8 contesta en 27 ms",
          "read_from": "Prueba de conexión",
          "relevant": true,
          "run_id": "R7",
          "observed_at": "2026-12-28T10:24:04.451000Z",
          "occurred_at": null
        },
        {
          "id": "F11",
          "kind": "dns.resolution",
          "subject": "www.microsoft.com",
          "data": {
            "configured": true,
            "servers": [
              "192.168.1.1"
            ],
            "status": "resolved",
            "latency_ms": 18,
            "slow": false
          },
          "category": "network",
          "label": "DNS configurado",
          "text": "El DNS configurado encuentra www.microsoft.com en 18 ms",
          "read_from": "Consulta DNS",
          "relevant": false,
          "run_id": "R8",
          "observed_at": "2026-12-28T10:24:04.869000Z",
          "occurred_at": null
        },
        {
          "id": "F12",
          "kind": "dns.resolution",
          "subject": "www.google.com",
          "data": {
            "configured": true,
            "servers": [
              "192.168.1.1"
            ],
            "status": "resolved",
            "latency_ms": 21,
            "slow": false
          },
          "category": "network",
          "label": "DNS configurado",
          "text": "El DNS configurado encuentra www.google.com en 21 ms",
          "read_from": "Consulta DNS",
          "relevant": false,
          "run_id": "R9",
          "observed_at": "2026-12-28T10:24:05.290000Z",
          "occurred_at": null
        },
        {
          "id": "F13",
          "kind": "net.proxy",
          "subject": "192.168.1.50:8080",
          "data": {
            "enabled": true,
            "status": "timeout",
            "automatic": false
          },
          "category": "configuration",
          "label": "Proxy",
          "text": "Hay un proxy activado, pero no contesta",
          "read_from": "Configuración de proxy",
          "relevant": true,
          "run_id": "R10",
          "observed_at": "2026-12-28T10:24:05.690000Z",
          "occurred_at": null
        },
        {
          "id": "F14",
          "kind": "event.no_service_errors",
          "subject": "Servicios de red",
          "data": {},
          "category": "event",
          "label": "Eventos de servicios",
          "text": "Sin errores recientes en los servicios de red",
          "read_from": "Eventos de Windows",
          "relevant": false,
          "run_id": "R11",
          "observed_at": "2026-12-28T10:24:02.400000Z",
          "occurred_at": null
        },
        {
          "id": "F15",
          "kind": "service.all_ok",
          "subject": "Servicios de red",
          "data": {
            "names": [
              "Dhcp",
              "Dnscache",
              "WlanSvc"
            ]
          },
          "category": "configuration",
          "label": "Servicio de Windows",
          "text": "Los servicios de red están como deben",
          "read_from": "Servicios de Windows",
          "relevant": false,
          "run_id": "R12",
          "observed_at": "2026-12-28T10:24:02.100000Z",
          "occurred_at": null
        }
      ],
      "hypotheses": [
        {
          "id": "H1",
          "title": "El proxy configurado no responde",
          "origin": "rule",
          "status": "confirmed",
          "confidence": "high",
          "confidence_reason": "Confirmada: ha superado su prueba.",
          "links": [
            {
              "fact_id": "F13",
              "relation": "supports",
              "strength": "strong",
              "rule_id": "C25",
              "explanation": "Está activado, pero no contesta."
            },
            {
              "fact_id": "F9",
              "relation": "supports",
              "strength": "medium",
              "rule_id": "C25",
              "explanation": "Sin pasar por el proxy sí hay conexión."
            },
            {
              "fact_id": "F10",
              "relation": "supports",
              "strength": "medium",
              "rule_id": "C25",
              "explanation": "Sin pasar por el proxy sí hay conexión."
            }
          ]
        }
      ],
      "pending_checks": [],
      "limitations": [
        {
          "subject": "Quién lo ha activado",
          "reason": "Windows no lo indica: puede ser una persona, un programa o tu empresa.",
          "run_id": null
        }
      ],
      "diagnosis": {
        "level": "confirmed_cause",
        "title": "El proxy configurado no responde",
        "summary": "El equipo intenta salir a internet a través de un proxy que no contesta.",
        "next_steps": [
          "Si no usas proxy, desactivarlo en Configuración > Red e Internet > Proxy.",
          "Si es de tu empresa, avisar a quien lleve la red."
        ],
        "ruled_out": [
          "F1",
          "F3",
          "F4",
          "F5",
          "F6",
          "F7",
          "F8",
          "F11",
          "F12",
          "F14",
          "F15"
        ],
        "coverage": "full",
        "severity": "high",
        "severity_reason": "Alto: impide navegar a los programas que usan el proxy.",
        "fault_area": null,
        "hypothesis_ids": [
          "H1"
        ],
        "detail": "Hay un proxy activado en Windows. Los programas que lo usan se quedan sin conexión.",
        "proof": "sin pasar por el proxy sí hay conexión.",
        "metrics": [
          {
            "kind": "impact",
            "name": "Impacto en el equipo",
            "value": "Alto"
          }
        ]
      },
      "ai": null
    }
  },
  "sin_ip": {
    "tareas": {
      "network": "Comprobando router, salida y DNS...",
      "event": "Leyendo eventos de los servicios de red...",
      "system": "Revisando los servicios de red..."
    },
    "investigacion": {
      "id": "sin_ip",
      "description": "Ejemplo",
      "incident_type": "connectivity",
      "status": "completed",
      "mode": "rules",
      "source": "simulated",
      "started_at": "2026-12-28T10:24:00Z",
      "finished_at": "2026-12-28T10:24:09.510000Z",
      "runs": [
        {
          "id": "R1",
          "tool": "net.adapters",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 700
        },
        {
          "id": "R2",
          "tool": "net.devices",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00.700000Z",
          "duration_ms": 600
        },
        {
          "id": "R3",
          "tool": "net.ip_config",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:01.300000Z",
          "duration_ms": 900
        },
        {
          "id": "R4",
          "tool": "net.ping_gateway",
          "agent": "network",
          "params": {},
          "status": "empty",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:02.200000Z",
          "duration_ms": 900
        },
        {
          "id": "R5",
          "tool": "net.neighbors",
          "agent": "network",
          "params": {},
          "status": "empty",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:03.100000Z",
          "duration_ms": 500
        },
        {
          "id": "R6",
          "tool": "net.test_tcp",
          "agent": "network",
          "params": {
            "destination": "1.1.1.1"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:03.600000Z",
          "duration_ms": 403
        },
        {
          "id": "R7",
          "tool": "net.test_tcp",
          "agent": "network",
          "params": {
            "destination": "8.8.8.8"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:04.003000Z",
          "duration_ms": 403
        },
        {
          "id": "R8",
          "tool": "net.resolve_dns",
          "agent": "network",
          "params": {
            "name": "www.microsoft.com"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:04.406000Z",
          "duration_ms": 402
        },
        {
          "id": "R9",
          "tool": "net.resolve_dns",
          "agent": "network",
          "params": {
            "name": "www.google.com"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:04.808000Z",
          "duration_ms": 402
        },
        {
          "id": "R10",
          "tool": "net.proxy",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:05.210000Z",
          "duration_ms": 400
        },
        {
          "id": "R11",
          "tool": "event.service_errors",
          "agent": "event",
          "params": {},
          "status": "empty",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 2400
        },
        {
          "id": "R12",
          "tool": "service.detail",
          "agent": "system",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 2100
        }
      ],
      "facts": [
        {
          "id": "F1",
          "kind": "net.adapter",
          "subject": "Wi-Fi",
          "data": {
            "state": "connected",
            "slow_cable": false,
            "medium": "wifi",
            "description": "Tarjeta Wi-Fi"
          },
          "category": "network",
          "label": "Adaptador de red",
          "text": "Wi-Fi conectado",
          "read_from": "Adaptadores de red",
          "relevant": false,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:00.700000Z",
          "occurred_at": null
        },
        {
          "id": "F2",
          "kind": "net.adapter",
          "subject": "Ethernet",
          "data": {
            "state": "disconnected",
            "slow_cable": false,
            "medium": "cable",
            "description": "Tarjeta de cable"
          },
          "category": "network",
          "label": "Adaptador de red",
          "text": "Ethernet sin conexión",
          "read_from": "Adaptadores de red",
          "relevant": false,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:00.700000Z",
          "occurred_at": null
        },
        {
          "id": "F3",
          "kind": "net.device",
          "subject": "Tarjeta Wi-Fi",
          "data": {
            "problem": 0
          },
          "category": "configuration",
          "label": "Dispositivo de red",
          "text": "Tarjeta Wi-Fi: Windows la detecta sin problemas",
          "read_from": "Dispositivos de Windows",
          "relevant": false,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:01.300000Z",
          "occurred_at": null
        },
        {
          "id": "F4",
          "kind": "net.device",
          "subject": "Tarjeta de cable",
          "data": {
            "problem": 0
          },
          "category": "configuration",
          "label": "Dispositivo de red",
          "text": "Tarjeta de cable: Windows la detecta sin problemas",
          "read_from": "Dispositivos de Windows",
          "relevant": false,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:01.300000Z",
          "occurred_at": null
        },
        {
          "id": "F5",
          "kind": "net.ip_address",
          "subject": "Wi-Fi",
          "data": {
            "dhcp": true,
            "addresses": [
              {
                "address": "169.254.18.77",
                "prefix": 16,
                "automatic": true,
                "duplicate": false
              }
            ],
            "dns": []
          },
          "category": "network",
          "label": "Dirección IP",
          "text": "IP provisional de Windows: 169.254.18.77",
          "read_from": "Configuración IP",
          "relevant": true,
          "run_id": "R3",
          "observed_at": "2026-12-28T10:24:02.200000Z",
          "occurred_at": null
        },
        {
          "id": "F6",
          "kind": "net.gateway",
          "subject": "Wi-Fi",
          "data": {
            "gateways": []
          },
          "category": "network",
          "label": "Puerta de enlace",
          "text": "Wi-Fi no tiene puerta de enlace",
          "read_from": "Configuración IP",
          "relevant": true,
          "run_id": "R3",
          "observed_at": "2026-12-28T10:24:02.200000Z",
          "occurred_at": null
        },
        {
          "id": "F7",
          "kind": "net.tcp_connection",
          "subject": "1.1.1.1",
          "data": {
            "status": "error",
            "latency_ms": 3,
            "slow": false
          },
          "category": "network",
          "label": "Salida a internet",
          "text": "No se ha podido conectar con 1.1.1.1",
          "read_from": "Prueba de conexión",
          "relevant": true,
          "run_id": "R6",
          "observed_at": "2026-12-28T10:24:04.003000Z",
          "occurred_at": null
        },
        {
          "id": "F8",
          "kind": "net.tcp_connection",
          "subject": "8.8.8.8",
          "data": {
            "status": "error",
            "latency_ms": 3,
            "slow": false
          },
          "category": "network",
          "label": "Salida a internet",
          "text": "No se ha podido conectar con 8.8.8.8",
          "read_from": "Prueba de conexión",
          "relevant": true,
          "run_id": "R7",
          "observed_at": "2026-12-28T10:24:04.406000Z",
          "occurred_at": null
        },
        {
          "id": "F9",
          "kind": "dns.resolution",
          "subject": "www.microsoft.com",
          "data": {
            "configured": true,
            "servers": [],
            "status": "no_server",
            "latency_ms": 2,
            "slow": false
          },
          "category": "network",
          "label": "DNS configurado",
          "text": "No hay ningún DNS al que preguntar por www.microsoft.com",
          "read_from": "Consulta DNS",
          "relevant": true,
          "run_id": "R8",
          "observed_at": "2026-12-28T10:24:04.808000Z",
          "occurred_at": null
        },
        {
          "id": "F10",
          "kind": "dns.resolution",
          "subject": "www.google.com",
          "data": {
            "configured": true,
            "servers": [],
            "status": "no_server",
            "latency_ms": 2,
            "slow": false
          },
          "category": "network",
          "label": "DNS configurado",
          "text": "No hay ningún DNS al que preguntar por www.google.com",
          "read_from": "Consulta DNS",
          "relevant": true,
          "run_id": "R9",
          "observed_at": "2026-12-28T10:24:05.210000Z",
          "occurred_at": null
        },
        {
          "id": "F11",
          "kind": "net.proxy",
          "subject": "Equipo",
          "data": {
            "enabled": false,
            "status": null,
            "automatic": false
          },
          "category": "configuration",
          "label": "Proxy",
          "text": "No hay ningún proxy",
          "read_from": "Configuración de proxy",
          "relevant": false,
          "run_id": "R10",
          "observed_at": "2026-12-28T10:24:05.610000Z",
          "occurred_at": null
        },
        {
          "id": "F12",
          "kind": "event.no_service_errors",
          "subject": "Servicios de red",
          "data": {},
          "category": "event",
          "label": "Eventos de servicios",
          "text": "Sin errores recientes en los servicios de red",
          "read_from": "Eventos de Windows",
          "relevant": false,
          "run_id": "R11",
          "observed_at": "2026-12-28T10:24:02.400000Z",
          "occurred_at": null
        },
        {
          "id": "F13",
          "kind": "service.all_ok",
          "subject": "Servicios de red",
          "data": {
            "names": [
              "Dhcp",
              "Dnscache",
              "WlanSvc"
            ]
          },
          "category": "configuration",
          "label": "Servicio de Windows",
          "text": "Los servicios de red están como deben",
          "read_from": "Servicios de Windows",
          "relevant": false,
          "run_id": "R12",
          "observed_at": "2026-12-28T10:24:02.100000Z",
          "occurred_at": null
        }
      ],
      "hypotheses": [
        {
          "id": "H1",
          "title": "El router no ha dado una dirección IP",
          "origin": "rule",
          "status": "confirmed",
          "confidence": "high",
          "confidence_reason": "Confirmada: ha superado su prueba.",
          "links": [
            {
              "fact_id": "F5",
              "relation": "supports",
              "strength": "strong",
              "rule_id": "C09",
              "explanation": "El router no le ha dado una dirección IP."
            },
            {
              "fact_id": "F7",
              "relation": "supports",
              "strength": "weak",
              "rule_id": "X07",
              "explanation": "No se puede salir a internet."
            },
            {
              "fact_id": "F8",
              "relation": "supports",
              "strength": "weak",
              "rule_id": "X07",
              "explanation": "No se puede salir a internet."
            }
          ]
        },
        {
          "id": "H2",
          "title": "Falta la dirección del router",
          "origin": "rule",
          "status": "proposed",
          "confidence": "low",
          "confidence_reason": "Baja: ya lo explica otra causa: El router no ha dado una dirección IP.",
          "links": [
            {
              "fact_id": "F6",
              "relation": "supports",
              "strength": "strong",
              "rule_id": "C12",
              "explanation": "Falta la dirección del router."
            },
            {
              "fact_id": "F7",
              "relation": "supports",
              "strength": "weak",
              "rule_id": "X07",
              "explanation": "No se puede salir a internet."
            },
            {
              "fact_id": "F8",
              "relation": "supports",
              "strength": "weak",
              "rule_id": "X07",
              "explanation": "No se puede salir a internet."
            }
          ]
        }
      ],
      "pending_checks": [],
      "limitations": [
        {
          "subject": "El motivo del fallo",
          "reason": "No se sabe por qué el router no la ha dado.",
          "run_id": null
        }
      ],
      "diagnosis": {
        "level": "confirmed_cause",
        "title": "El router no ha dado una dirección IP",
        "summary": "El equipo está conectado, pero sin dirección no puede hablar con el router.",
        "next_steps": [
          "Desconectar y volver a conectar el Wi-Fi o el cable.",
          "Reiniciar el router y esperar unos minutos.",
          "Comprobar si les ocurre lo mismo a otros equipos de la casa."
        ],
        "ruled_out": [
          "F1",
          "F3",
          "F4",
          "F11",
          "F12",
          "F13"
        ],
        "coverage": "full",
        "severity": "high",
        "severity_reason": "Alto: no hay conexión a internet.",
        "fault_area": null,
        "hypothesis_ids": [
          "H1"
        ],
        "detail": "Windows se ha puesto una dirección provisional porque nadie le ha dado una.",
        "proof": "el equipo la pide en automático y tampoco ha recibido la del router.",
        "metrics": [
          {
            "kind": "impact",
            "name": "Impacto en el equipo",
            "value": "Alto"
          }
        ]
      },
      "ai": null
    }
  },
  "sin_permisos": {
    "tareas": {
      "network": "Comprobando router, salida y DNS...",
      "event": "Leyendo eventos de los servicios de red...",
      "system": "Revisando los servicios de red..."
    },
    "investigacion": {
      "id": "sin_permisos",
      "description": "Ejemplo",
      "incident_type": "connectivity",
      "status": "completed",
      "mode": "rules",
      "source": "simulated",
      "started_at": "2026-12-28T10:24:00Z",
      "finished_at": "2026-12-28T10:24:08.900000Z",
      "runs": [
        {
          "id": "R1",
          "tool": "net.adapters",
          "agent": "network",
          "params": {},
          "status": "denied",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 500
        },
        {
          "id": "R2",
          "tool": "net.devices",
          "agent": "network",
          "params": {},
          "status": "denied",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00.500000Z",
          "duration_ms": 500
        },
        {
          "id": "R3",
          "tool": "net.ip_config",
          "agent": "network",
          "params": {},
          "status": "denied",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:01Z",
          "duration_ms": 500
        },
        {
          "id": "R4",
          "tool": "net.ping_gateway",
          "agent": "network",
          "params": {},
          "status": "denied",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:01.500000Z",
          "duration_ms": 500
        },
        {
          "id": "R5",
          "tool": "net.neighbors",
          "agent": "network",
          "params": {},
          "status": "denied",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:02Z",
          "duration_ms": 500
        },
        {
          "id": "R6",
          "tool": "net.test_tcp",
          "agent": "network",
          "params": {
            "destination": "1.1.1.1"
          },
          "status": "denied",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:02.500000Z",
          "duration_ms": 500
        },
        {
          "id": "R7",
          "tool": "net.test_tcp",
          "agent": "network",
          "params": {
            "destination": "8.8.8.8"
          },
          "status": "denied",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:03Z",
          "duration_ms": 500
        },
        {
          "id": "R8",
          "tool": "net.resolve_dns",
          "agent": "network",
          "params": {
            "name": "www.microsoft.com"
          },
          "status": "denied",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:03.500000Z",
          "duration_ms": 500
        },
        {
          "id": "R9",
          "tool": "net.resolve_dns",
          "agent": "network",
          "params": {
            "name": "www.google.com"
          },
          "status": "denied",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:04Z",
          "duration_ms": 500
        },
        {
          "id": "R10",
          "tool": "net.proxy",
          "agent": "network",
          "params": {},
          "status": "denied",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:04.500000Z",
          "duration_ms": 500
        },
        {
          "id": "R11",
          "tool": "event.service_errors",
          "agent": "event",
          "params": {},
          "status": "denied",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 500
        },
        {
          "id": "R12",
          "tool": "service.detail",
          "agent": "system",
          "params": {},
          "status": "denied",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 500
        }
      ],
      "facts": [],
      "hypotheses": [],
      "pending_checks": [],
      "limitations": [
        {
          "subject": "Todas las consultas",
          "reason": "Windows no ha dado permiso para leerlo",
          "run_id": "R1"
        }
      ],
      "diagnosis": {
        "level": "ruled_out",
        "title": "No se ha podido revisar el equipo",
        "summary": "Ninguna consulta ha dado resultado, así que no se sabe si hay una avería.",
        "next_steps": [
          "Cerrar SENTINEL, abrirlo otra vez y repetir el diagnóstico.",
          "Si el equipo es de una empresa, preguntar a quien lo administra."
        ],
        "ruled_out": [],
        "coverage": "none",
        "severity": null,
        "severity_reason": null,
        "fault_area": null,
        "hypothesis_ids": [],
        "detail": null,
        "proof": null,
        "metrics": []
      },
      "ai": null
    }
  },
  "sin_respuesta": {
    "tareas": {
      "network": "Comprobando router, salida y DNS...",
      "event": "Leyendo eventos de los servicios de red...",
      "system": "Revisando los servicios de red..."
    },
    "investigacion": {
      "id": "sin_respuesta",
      "description": "Ejemplo",
      "incident_type": "connectivity",
      "status": "completed",
      "mode": "rules",
      "source": "simulated",
      "started_at": "2026-12-28T10:24:00Z",
      "finished_at": "2026-12-28T10:24:19.339000Z",
      "runs": [
        {
          "id": "R1",
          "tool": "net.adapters",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 700
        },
        {
          "id": "R2",
          "tool": "net.devices",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00.700000Z",
          "duration_ms": 600
        },
        {
          "id": "R3",
          "tool": "net.ip_config",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:01.300000Z",
          "duration_ms": 900
        },
        {
          "id": "R4",
          "tool": "net.ping_gateway",
          "agent": "network",
          "params": {},
          "status": "timeout",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:02.200000Z",
          "duration_ms": 3000
        },
        {
          "id": "R5",
          "tool": "net.neighbors",
          "agent": "network",
          "params": {},
          "status": "timeout",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:05.200000Z",
          "duration_ms": 3000
        },
        {
          "id": "R6",
          "tool": "net.test_tcp",
          "agent": "network",
          "params": {
            "destination": "1.1.1.1"
          },
          "status": "timeout",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:08.200000Z",
          "duration_ms": 3000
        },
        {
          "id": "R7",
          "tool": "net.test_tcp",
          "agent": "network",
          "params": {
            "destination": "8.8.8.8"
          },
          "status": "timeout",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:11.200000Z",
          "duration_ms": 3000
        },
        {
          "id": "R8",
          "tool": "net.resolve_dns",
          "agent": "network",
          "params": {
            "name": "www.microsoft.com"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:14.200000Z",
          "duration_ms": 418
        },
        {
          "id": "R9",
          "tool": "net.resolve_dns",
          "agent": "network",
          "params": {
            "name": "www.google.com"
          },
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:14.618000Z",
          "duration_ms": 421
        },
        {
          "id": "R10",
          "tool": "net.proxy",
          "agent": "network",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:15.039000Z",
          "duration_ms": 400
        },
        {
          "id": "R11",
          "tool": "event.service_errors",
          "agent": "event",
          "params": {},
          "status": "empty",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 2400
        },
        {
          "id": "R12",
          "tool": "service.detail",
          "agent": "system",
          "params": {},
          "status": "ok",
          "source": "simulated",
          "started_at": "2026-12-28T10:24:00Z",
          "duration_ms": 2100
        }
      ],
      "facts": [
        {
          "id": "F1",
          "kind": "net.adapter",
          "subject": "Wi-Fi",
          "data": {
            "state": "connected",
            "slow_cable": false,
            "medium": "wifi",
            "description": "Tarjeta Wi-Fi"
          },
          "category": "network",
          "label": "Adaptador de red",
          "text": "Wi-Fi conectado",
          "read_from": "Adaptadores de red",
          "relevant": false,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:00.700000Z",
          "occurred_at": null
        },
        {
          "id": "F2",
          "kind": "net.adapter",
          "subject": "Ethernet",
          "data": {
            "state": "disconnected",
            "slow_cable": false,
            "medium": "cable",
            "description": "Tarjeta de cable"
          },
          "category": "network",
          "label": "Adaptador de red",
          "text": "Ethernet sin conexión",
          "read_from": "Adaptadores de red",
          "relevant": false,
          "run_id": "R1",
          "observed_at": "2026-12-28T10:24:00.700000Z",
          "occurred_at": null
        },
        {
          "id": "F3",
          "kind": "net.device",
          "subject": "Tarjeta Wi-Fi",
          "data": {
            "problem": 0
          },
          "category": "configuration",
          "label": "Dispositivo de red",
          "text": "Tarjeta Wi-Fi: Windows la detecta sin problemas",
          "read_from": "Dispositivos de Windows",
          "relevant": false,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:01.300000Z",
          "occurred_at": null
        },
        {
          "id": "F4",
          "kind": "net.device",
          "subject": "Tarjeta de cable",
          "data": {
            "problem": 0
          },
          "category": "configuration",
          "label": "Dispositivo de red",
          "text": "Tarjeta de cable: Windows la detecta sin problemas",
          "read_from": "Dispositivos de Windows",
          "relevant": false,
          "run_id": "R2",
          "observed_at": "2026-12-28T10:24:01.300000Z",
          "occurred_at": null
        },
        {
          "id": "F5",
          "kind": "net.ip_address",
          "subject": "Wi-Fi",
          "data": {
            "dhcp": true,
            "addresses": [
              {
                "address": "192.168.1.34",
                "prefix": 24,
                "automatic": false,
                "duplicate": false
              }
            ],
            "dns": [
              "192.168.1.1"
            ]
          },
          "category": "network",
          "label": "Dirección IP",
          "text": "Dirección IP: 192.168.1.34",
          "read_from": "Configuración IP",
          "relevant": false,
          "run_id": "R3",
          "observed_at": "2026-12-28T10:24:02.200000Z",
          "occurred_at": null
        },
        {
          "id": "F6",
          "kind": "net.gateway",
          "subject": "Wi-Fi",
          "data": {
            "gateways": [
              "192.168.1.1"
            ]
          },
          "category": "network",
          "label": "Puerta de enlace",
          "text": "Puerta de enlace: 192.168.1.1",
          "read_from": "Configuración IP",
          "relevant": false,
          "run_id": "R3",
          "observed_at": "2026-12-28T10:24:02.200000Z",
          "occurred_at": null
        },
        {
          "id": "F7",
          "kind": "dns.resolution",
          "subject": "www.microsoft.com",
          "data": {
            "configured": true,
            "servers": [
              "192.168.1.1"
            ],
            "status": "resolved",
            "latency_ms": 18,
            "slow": false
          },
          "category": "network",
          "label": "DNS configurado",
          "text": "El DNS configurado encuentra www.microsoft.com en 18 ms",
          "read_from": "Consulta DNS",
          "relevant": false,
          "run_id": "R8",
          "observed_at": "2026-12-28T10:24:14.618000Z",
          "occurred_at": null
        },
        {
          "id": "F8",
          "kind": "dns.resolution",
          "subject": "www.google.com",
          "data": {
            "configured": true,
            "servers": [
              "192.168.1.1"
            ],
            "status": "resolved",
            "latency_ms": 21,
            "slow": false
          },
          "category": "network",
          "label": "DNS configurado",
          "text": "El DNS configurado encuentra www.google.com en 21 ms",
          "read_from": "Consulta DNS",
          "relevant": false,
          "run_id": "R9",
          "observed_at": "2026-12-28T10:24:15.039000Z",
          "occurred_at": null
        },
        {
          "id": "F9",
          "kind": "net.proxy",
          "subject": "Equipo",
          "data": {
            "enabled": false,
            "status": null,
            "automatic": false
          },
          "category": "configuration",
          "label": "Proxy",
          "text": "No hay ningún proxy",
          "read_from": "Configuración de proxy",
          "relevant": false,
          "run_id": "R10",
          "observed_at": "2026-12-28T10:24:15.439000Z",
          "occurred_at": null
        },
        {
          "id": "F10",
          "kind": "event.no_service_errors",
          "subject": "Servicios de red",
          "data": {},
          "category": "event",
          "label": "Eventos de servicios",
          "text": "Sin errores recientes en los servicios de red",
          "read_from": "Eventos de Windows",
          "relevant": false,
          "run_id": "R11",
          "observed_at": "2026-12-28T10:24:02.400000Z",
          "occurred_at": null
        },
        {
          "id": "F11",
          "kind": "service.all_ok",
          "subject": "Servicios de red",
          "data": {
            "names": [
              "Dhcp",
              "Dnscache",
              "WlanSvc"
            ]
          },
          "category": "configuration",
          "label": "Servicio de Windows",
          "text": "Los servicios de red están como deben",
          "read_from": "Servicios de Windows",
          "relevant": false,
          "run_id": "R12",
          "observed_at": "2026-12-28T10:24:02.100000Z",
          "occurred_at": null
        }
      ],
      "hypotheses": [],
      "pending_checks": [],
      "limitations": [
        {
          "subject": "Prueba con el router",
          "reason": "La consulta ha tardado demasiado",
          "run_id": "R4"
        },
        {
          "subject": "Equipos vecinos",
          "reason": "La consulta ha tardado demasiado",
          "run_id": "R5"
        },
        {
          "subject": "Prueba de conexión",
          "reason": "La consulta ha tardado demasiado",
          "run_id": "R6"
        },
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
        "title": "No se ha encontrado la avería",
        "summary": "No se ha visto ningún fallo claro, pero no se ha podido mirar todo.",
        "next_steps": [
          "Repetir el diagnóstico justo cuando ocurra el problema.",
          "Apuntar la hora y qué estabas haciendo.",
          "Probar con cable para comparar con el Wi-Fi."
        ],
        "ruled_out": [
          "F1",
          "F3",
          "F4",
          "F5",
          "F6",
          "F7",
          "F8",
          "F9",
          "F10",
          "F11"
        ],
        "coverage": "partial",
        "severity": null,
        "severity_reason": null,
        "fault_area": null,
        "hypothesis_ids": [],
        "detail": null,
        "proof": null,
        "metrics": []
      },
      "ai": null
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
        "coverage": "full",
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
      },
      "ai": null
    }
  }
};
