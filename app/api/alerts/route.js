import { NextRequest, NextResponse } from "next/server"

const MOCK_ALERTS = [
  {
    id: 1,
    machine_id: 1,
    machine_name: "Extrusora 01",
    type: "Temperatura Crítica",
    severity: "critical",
    message: "Temperatura acima do limite crítico detectada",
    value: 95,
    threshold: 85,
    status: "active",
    created_at: new Date(Date.now() - 1800000).toISOString(),
  },
  {
    id: 2,
    machine_id: 3,
    machine_name: "Misturador 03",
    type: "Manutenção Preventiva",
    severity: "medium",
    message: "Manutenção preventiva necessária em breve",
    status: "acknowledged",
    created_at: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 3,
    machine_id: 5,
    machine_name: "Vulcanizadora 05",
    type: "Parada de Emergência",
    severity: "critical",
    message: "Máquina parada inesperadamente - verificar sistema de segurança",
    status: "active",
    created_at: new Date(Date.now() - 7200000).toISOString(),
  },
  {
    id: 4,
    machine_id: 2,
    machine_name: "Prensa 02",
    type: "Vibração Anormal",
    severity: "high",
    message: "Vibração acima do normal detectada - possível desalinhamento",
    value: 8.5,
    threshold: 6.0,
    status: "resolved",
    created_at: new Date(Date.now() - 86400000).toISOString(),
    resolved_at: new Date(Date.now() - 43200000).toISOString(),
  },
  {
    id: 5,
    machine_id: 7,
    machine_name: "Cortadora 07",
    type: "Pressão Baixa",
    severity: "low",
    message: "Pressão do sistema ligeiramente abaixo do ideal",
    value: 42,
    threshold: 45,
    status: "active",
    created_at: new Date(Date.now() - 10800000).toISOString(),
  },
  {
    id: 6,
    machine_id: 4,
    machine_name: "Calendário 04",
    type: "Velocidade Irregular",
    severity: "high",
    message: "Variação de velocidade detectada - ajuste necessário",
    value: 1520,
    threshold: 1500,
    status: "acknowledged",
    created_at: new Date(Date.now() - 5400000).toISOString(),
  },
  {
    id: 7,
    machine_id: 6,
    machine_name: "Resfriador 06",
    type: "Temperatura Elevada",
    severity: "medium",
    message: "Sistema de resfriamento operando próximo ao limite",
    value: 78,
    threshold: 80,
    status: "active",
    created_at: new Date(Date.now() - 14400000).toISOString(),
  },
  {
    id: 8,
    machine_id: 8,
    machine_name: "Extrusora 08",
    type: "Consumo Energético Alto",
    severity: "low",
    message: "Consumo de energia acima da média - verificar eficiência",
    status: "resolved",
    created_at: new Date(Date.now() - 172800000).toISOString(),
    resolved_at: new Date(Date.now() - 86400000).toISOString(),
  },
]

export async function GET(request) {
  const { searchParams } = new URL(request.url)
  const status = searchParams.get("status")
  const severity = searchParams.get("severity")

  let filteredAlerts = [...MOCK_ALERTS]

  if (status && status !== "all") {
    filteredAlerts = filteredAlerts.filter((alert) => alert.status === status)
  }

  if (severity && severity !== "all") {
    filteredAlerts = filteredAlerts.filter((alert) => alert.severity === severity)
  }

  // Ordenar por data de criação (mais recentes primeiro)
  filteredAlerts.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

  return NextResponse.json(filteredAlerts)
}
