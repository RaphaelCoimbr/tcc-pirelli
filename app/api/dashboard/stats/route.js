import { NextResponse } from "next/server"
import fs from "fs"
import path from "path"

const DB_PATH = path.join(process.cwd(), "lib", "db-mock.json")
const ALERTS_PATH = path.join(process.cwd(), "lib", "alerts-db.json")
const MAINTENANCE_PATH = path.join(process.cwd(), "lib", "maintenance-db.json")
const USERS_DB = path.join(process.cwd(), "lib", "users-db.json")

function readJSON(filePath) {
  try {
    if (!fs.existsSync(filePath)) return []
    const data = fs.readFileSync(filePath, "utf8")
    return JSON.parse(data)
  } catch (error) {
    console.error(`Erro ao ler ${filePath}:`, error)
    return []
  }
}

export async function GET(request) {
  try {
    const machines = readJSON(DB_PATH)
    const alerts = readJSON(ALERTS_PATH)
    const tickets = readJSON(MAINTENANCE_PATH)
    
    // Tentar identificar o usuário pelo token para filtrar estatísticas se necessário
    const authHeader = request.headers.get("Authorization")
    let userArea = null
    let isAdmin = false

    if (authHeader && authHeader.startsWith("Bearer ")) {
      try {
        const token = authHeader.substring(7)
        const decoded = JSON.parse(Buffer.from(token, "base64").toString())
        const users = readJSON(USERS_DB)
        const user = users.find(u => u.id === decoded.userId)
        if (user) {
          userArea = user.area?.toLowerCase()
          isAdmin = user.role === "admin"
        }
      } catch (e) {
        console.error("Erro ao decodificar token nas estatísticas:", e)
      }
    }

    const stats = {
      total_machines: machines.length,
      online_machines: machines.filter(m => m.status === "online").length,
      alert_machines: machines.filter(m => m.status === "alert").length,
      maintenance_machines: machines.filter(m => m.status === "maintenance").length,
      offline_machines: machines.filter(m => m.status === "offline").length,
      active_alerts: alerts.filter(a => a.status === "active").length,
      critical_alerts: alerts.filter(a => a.status === "active" && a.severity === "critical").length,
      maintenance_electrical: tickets.filter(t => t.tipo_area === "elétrica").length,
      maintenance_mechanical: tickets.filter(t => t.tipo_area === "mecânica").length,
    }

    // Se não for admin, as estatísticas de manutenção mostradas podem ser focadas na área dele
    if (!isAdmin && userArea) {
      stats.user_area = userArea
      stats.user_area_tickets = tickets.filter(t => t.tipo_area?.toLowerCase() === userArea).length
    }

    return NextResponse.json(stats)
  } catch (error) {
    console.error("Erro no GET /api/dashboard/stats:", error)
    return NextResponse.json({ error: "Erro ao processar estatísticas" }, { status: 500 })
  }
}
