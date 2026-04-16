import { NextResponse } from "next/server"
import fs from "fs"
import path from "path"

const HISTORY_PATH = path.join(process.cwd(), "lib", "maintenance-history.json")
const USERS_DB = path.join(process.cwd(), "lib", "users-db.json")

function readDB(filePath) {
  try {
    if (!fs.existsSync(filePath)) {
      return []
    }
    const data = fs.readFileSync(filePath, "utf8")
    return JSON.parse(data)
  } catch (error) {
    console.error(`Erro ao ler ${filePath}:`, error)
    return []
  }
}

export async function GET(request) {
  try {
    let history = readDB(HISTORY_PATH)
    
    // Tentar identificar o usuário pelo token para filtrar por área
    const authHeader = request.headers.get("Authorization")
    let userArea = null
    let isAdmin = false

    if (authHeader && authHeader.startsWith("Bearer ")) {
      try {
        const token = authHeader.substring(7)
        const decoded = JSON.parse(Buffer.from(token, "base64").toString())
        const users = readDB(USERS_DB)
        const user = users.find(u => u.id === decoded.userId)
        if (user) {
          userArea = user.area?.toLowerCase()
          isAdmin = user.role === "admin"
        }
      } catch (e) {
        console.error("Erro ao decodificar token no histórico:", e)
      }
    }

    // Se não for admin e tiver área, filtrar o histórico
    if (!isAdmin && userArea) {
      history = history.filter(h => h.tipo_area?.toLowerCase() === userArea)
    }

    // Retornar histórico ordenado pelo mais recente
    const sortedHistory = [...history].sort((a, b) => new Date(b.resolved_at) - new Date(a.resolved_at))
    return NextResponse.json(sortedHistory)
  } catch (error) {
    console.error("Erro no GET /api/maintenance/history:", error)
    return NextResponse.json({ error: "Erro ao ler histórico" }, { status: 500 })
  }
}
