import { NextResponse } from "next/server"
import fs from "fs"
import path from "path"

const AUDIT_LOGS = path.join(process.cwd(), "lib", "audit-logs.json")
const USERS_DB = path.join(process.cwd(), "lib", "users-db.json")

function readDB(filePath) {
  try {
    if (!fs.existsSync(filePath)) return []
    return JSON.parse(fs.readFileSync(filePath, "utf8"))
  } catch (error) {
    console.error(`Erro ao ler ${filePath}:`, error)
    return []
  }
}

function mapAuditActionToEventType(action) {
  const mapping = {
    "LOGIN_SUCCESS": "user_login",
    "LOGIN_FAILED_INVALID_CREDENTIALS": "user_login",
    "LOGIN_FAILED_INACTIVE_ACCOUNT": "user_login",
    "IMPERSONATE_SUCCESS": "admin_impersonate",
    "IMPERSONATE_FAILED_UNAUTHORIZED": "admin_impersonate_failed",
    "ADMIN_REAL_LOGIN_SUCCESS": "admin_real_login",
    "ADMIN_REAL_LOGIN_FAILED_UNAUTHORIZED": "admin_real_login_failed",
    "CREATE_MAINTENANCE_TICKET": "machine_maintenance",
    "ASSUME_MAINTENANCE_TICKET": "machine_maintenance",
    "RESOLVE_MAINTENANCE_TICKET": "machine_maintenance",
    "UNAUTHORIZED_TICKET_ACCESS_ATTEMPT": "security_alert",
    "CREATE_USER": "user_created",
    "DELETE_USER": "user_deleted",
    "UPDATE_USER": "user_updated",
  }
  return mapping[action] || "system_event"
}

function getActionDescription(action, details) {
  const descriptions = {
    "LOGIN_SUCCESS": `Login realizado: ${details?.user_name || "Usuário desconhecido"}`,
    "LOGIN_FAILED_INVALID_CREDENTIALS": "Tentativa de login com credenciais inválidas",
    "IMPERSONATE_SUCCESS": `Admin assumiu conta: ${details?.target_user_name || "Usuário desconhecido"}`,
    "ADMIN_REAL_LOGIN_SUCCESS": `Admin fez login real como: ${details?.target_user_name || "Usuário desconhecido"}`,
    "CREATE_MAINTENANCE_TICKET": `Chamado de manutenção criado (${details?.area || "Área desconhecida"})`,
    "ASSUME_MAINTENANCE_TICKET": `Chamado de manutenção assumido (${details?.area || "Área desconhecida"})`,
    "RESOLVE_MAINTENANCE_TICKET": `Chamado de manutenção resolvido (${details?.area || "Área desconhecida"})`,
    "UNAUTHORIZED_TICKET_ACCESS_ATTEMPT": "Tentativa de acesso não autorizado a chamado",
    "CREATE_USER": `Novo usuário criado: ${details?.user_name || "Usuário desconhecido"}`,
    "DELETE_USER": `Usuário excluído: ${details?.user_name || "Usuário desconhecido"}`,
  }
  return descriptions[action] || action
}

export async function GET(request) {
  try {
    const searchParams = request.nextUrl.searchParams
    const type = searchParams.get("type")
    
    const auditLogs = readDB(AUDIT_LOGS)
    const users = readDB(USERS_DB)

    // Converter logs de auditoria para formato de eventos
    const events = auditLogs.map(log => {
      const eventType = mapAuditActionToEventType(log.action)
      const description = getActionDescription(log.action, log.details)
      
      return {
        id: log.id,
        type: eventType,
        description,
        user: log.username || "Sistema",
        machine: log.details?.machine_id ? `Máquina #${log.details.machine_id}` : "-",
        details: JSON.stringify(log.details || {}),
        timestamp: log.timestamp,
        action: log.action,
        userId: log.userId
      }
    })

    // Filtrar por tipo se especificado
    let filtered = events
    if (type && type !== "all") {
      filtered = events.filter(event => event.type === type)
    }

    // Ordenar por timestamp (mais recente primeiro)
    filtered.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))

    return NextResponse.json(filtered)
  } catch (error) {
    console.error("Erro ao ler histórico:", error)
    return NextResponse.json({ error: "Erro ao ler histórico" }, { status: 500 })
  }
}
