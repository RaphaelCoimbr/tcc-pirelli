import { NextRequest, NextResponse } from "next/server"
import fs from "fs"
import path from "path"

const ALERTS_DB = path.join(process.cwd(), "lib", "alerts-db.json")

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

export async function PATCH(request, { params }) {
  try {
    const { id } = await params
    const body = await request.json()
    const { status } = body

    const alerts = readDB(ALERTS_DB)
    const alertIndex = alerts.findIndex(a => a.id === Number.parseInt(id))
    
    if (alertIndex === -1) {
      return NextResponse.json({ error: "Alerta não encontrado" }, { status: 404 })
    }

    const alert = alerts[alertIndex]
    alert.status = status
    if (status === "resolved") {
      alert.resolved_at = new Date().toISOString()
    }

    writeDB(ALERTS_DB, alerts)

    return NextResponse.json({
      id: Number.parseInt(id),
      status,
      resolved_at: alert.resolved_at,
      updated_at: new Date().toISOString(),
    })
  } catch (error) {
    console.error("Erro ao atualizar alerta:", error)
    return NextResponse.json({ error: "Erro ao atualizar alerta" }, { status: 500 })
  }
}
