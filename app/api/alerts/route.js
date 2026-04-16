import { NextResponse } from "next/server"
import fs from "fs"
import path from "path"
import { generateDiagnosis, evaluateCombinedAlerts } from "@/lib/monitoring-rules-440v"

const ALERTS_DB = path.join(process.cwd(), "lib", "alerts-db.json")
const MAINTENANCE_DB = path.join(process.cwd(), "lib", "maintenance-db.json")
const MACHINES_DB = path.join(process.cwd(), "lib", "db-mock.json")

function readDB(filePath) {
  try {
    if (!fs.existsSync(filePath)) return []
    return JSON.parse(fs.readFileSync(filePath, "utf8"))
  } catch (error) {
    console.error(`Erro ao ler ${filePath}:`, error)
    return []
  }
}

function writeDB(filePath, data) {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2))
    return true
  } catch (error) {
    console.error(`Erro ao escrever em ${filePath}:`, error)
    return false
  }
}

export async function GET(request) {
  const { searchParams } = new URL(request.url)
  const status = searchParams.get("status")
  const severity = searchParams.get("severity")

  let alerts = readDB(ALERTS_DB)

  if (status && status !== "all") {
    alerts = alerts.filter((a) => a.status === status)
  }
  if (severity && severity !== "all") {
    alerts = alerts.filter((a) => a.severity === severity)
  }

  alerts.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
  return NextResponse.json(alerts)
}

export async function POST(request) {
  try {
    const body = await request.json()
    const { machine_id, readings } = body

    const alerts = readDB(ALERTS_DB)
    const machines = readDB(MACHINES_DB)
    const tickets = readDB(MAINTENANCE_DB)

    const machine = machines.find((m) => m.id === machine_id)
    if (!machine) return NextResponse.json({ error: "Máquina não encontrada" }, { status: 404 })

    // ===== MOTOR DE DIAGNÓSTICO 440V =====
    const { voltage, current, vibration, temperature } = readings || {}

    // Gerar diagnóstico completo com as regras 440V
    const diagnosis = generateDiagnosis(voltage, current, temperature, vibration)
    const combinedAlerts = diagnosis.alerts

    // Se não há alertas críticos, retornar sucesso sem criar alerta
    if (combinedAlerts.length === 0 || combinedAlerts.every((a) => a.severity === "none")) {
      return NextResponse.json({
        message: "Máquina operando normalmente dentro dos parâmetros 440V",
        diagnosis,
      })
    }

    // Processar cada alerta gerado
    const createdAlerts = []
    const createdTickets = []

    for (const alert of combinedAlerts) {
      // Pular alertas de informação apenas (não criar ticket)
      if (alert.severity === "info" || alert.severity === "none") {
        continue
      }

      // Mapear severidade do alerta para severidade do sistema
      let systemSeverity = "medium"
      let tipo_area = "elétrica"
      let machineStatus = "alert"

      if (alert.severity === "critical") {
        systemSeverity = "critical"
        machineStatus = "maintenance"
      } else if (alert.severity === "warning") {
        systemSeverity = "high"
        machineStatus = "alert"
      }

      // Determinar área da manutenção baseado no tipo de alerta
      // Priorizar mecânica se o alerta tiver forte indicação mecânica, senão elétrica
      if (
        alert.type.includes("Vibração") ||
        alert.type.includes("Rolamento") ||
        alert.type.includes("Desalinhamento") ||
        alert.type.includes("Temperatura Crítica") || // Temperatura pode ser mecânica (atrito) ou elétrica (superaquecimento)
        alert.type.includes("Pressão Anormal") ||
        alert.type.includes("Esforço Mecânico")
      ) {
        tipo_area = "mecânica"
      } else if (
        alert.type.includes("Tensão") ||
        alert.type.includes("Corrente") ||
        alert.type.includes("POWER_FAILURE") ||
        alert.type.includes("OVERVOLTAGE") ||
        alert.type.includes("CRITICAL_OVERLOAD") ||
        alert.type.includes("OVERLOAD") ||
        alert.type.includes("LOW_LOAD") ||
        alert.type.includes("MACHINE_OFF") ||
        alert.type.includes("MACHINE_STOPPED")
      ) {
        tipo_area = "elétrica"
      } else {
        // Default para elétrica se não for claramente mecânica
        tipo_area = "elétrica"
      }

      // 1. Criar o Alerta
      const newAlert = {
        id: alerts.length > 0 ? Math.max(...alerts.map((a) => a.id), 0) + 1 : 1,
        machine_id: machine.id,
        machine_name: machine.name,
        type: alert.type,
        severity: systemSeverity,
        message: alert.message,
        value: current,
        threshold: 80,
        status: "active",
        created_at: new Date().toISOString(),
        voltage: voltage,
        current: current,
        power: diagnosis.power.value,
      }
      alerts.push(newAlert)
      createdAlerts.push(newAlert)

      // 2. Criar Chamado de Manutenção Automático
      const newTicket = {
        id: tickets.length > 0 ? Math.max(...tickets.map((t) => t.id), 0) + 1 : 1,
        machine_id: machine.id,
        machine_name: machine.name,
        description: `[MONITORAMENTO 440V] ${alert.type}: ${alert.message}\n\nDados: Tensão=${voltage}V | Corrente=${current}A | Potência=${diagnosis.power.value}kW`,
        tipo_area: tipo_area,
        status: "Pendente",
        priority: systemSeverity === "critical" ? "Alta" : "Média",
        created_at: new Date().toISOString(),
        alert_id: newAlert.id,
        technician: null,
        started_at: null,
        resolved_at: null,
      }
      tickets.push(newTicket)
      createdTickets.push(newTicket)
    }

    // 3. Atualizar Status da Máquina baseado na severidade geral
    if (diagnosis.overall.severity === "critical") {
      machine.status = "maintenance"
    } else if (diagnosis.overall.severity === "warning") {
      machine.status = "alert"
    } else if (diagnosis.overall.status === "offline") {
      machine.status = "offline"
    }
    machine.last_reading = new Date().toISOString()

    // Salvar todas as alterações
    writeDB(ALERTS_DB, alerts)
    writeDB(MAINTENANCE_DB, tickets)
    writeDB(MACHINES_DB, machines)

    return NextResponse.json(
      {
        diagnosis,
        alerts_created: createdAlerts,
        tickets_created: createdTickets,
        machine_status_updated: machine.status,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error("Erro no diagnóstico 440V:", error)
    return NextResponse.json({ error: "Erro ao processar diagnóstico 440V" }, { status: 500 })
  }
}
