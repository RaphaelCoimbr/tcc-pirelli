import { NextResponse } from "next/server"
import fs from "fs"
import path from "path"

const MAINTENANCE_DB = path.join(process.cwd(), "lib", "maintenance-db.json")
const HISTORY_DB = path.join(process.cwd(), "lib", "maintenance-history.json")
const ALERTS_DB = path.join(process.cwd(), "lib", "alerts-db.json")
const MACHINES_DB = path.join(process.cwd(), "lib", "db-mock.json")
const USERS_DB = path.join(process.cwd(), "lib", "users-db.json")
const AUDIT_LOGS = path.join(process.cwd(), "lib", "audit-logs.json")

const VALID_AREAS = ["elétrica", "mecânica"]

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

async function getAuthenticatedUser(request) {
  const authHeader = request.headers.get("Authorization")
  if (!authHeader || !authHeader.startsWith("Bearer ")) return null
  
  try {
    const token = authHeader.substring(7)
    const decoded = JSON.parse(Buffer.from(token, "base64").toString())
    const users = readDB(USERS_DB)
    return users.find(u => u.id === decoded.userId)
  } catch (e) {
    return null
  }
}

function logAudit(action, details, userId, username) {
  try {
    const logs = readDB(AUDIT_LOGS)
    const newLog = {
      id: logs.length > 0 ? Math.max(...logs.map(l => l.id), 0) + 1 : 1,
      action,
      details,
      userId,
      username,
      timestamp: new Date().toISOString()
    }
    logs.push(newLog)
    writeDB(AUDIT_LOGS, logs)
  } catch (e) {
    console.error("Erro ao registrar auditoria:", e)
  }
}

export async function GET(request) {
  try {
    let tickets = readDB(MAINTENANCE_DB)
    const user = await getAuthenticatedUser(request)
    
    // Se não for admin e tiver área, filtra apenas os chamados da área dele
    if (user && user.role !== "admin" && user.area) {
      const userArea = user.area.toLowerCase()
      tickets = tickets.filter(t => t.tipo_area?.toLowerCase() === userArea)
    }
    
    return NextResponse.json(tickets)
  } catch (error) {
    console.error("Erro no GET /api/maintenance:", error)
    return NextResponse.json({ error: "Erro ao ler chamados" }, { status: 500 })
  }
}

export async function POST(request) {
  try {
    const body = await request.json()
    const user = await getAuthenticatedUser(request)

    // Validação 1: Usuário autenticado
    if (!user) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    // Validação 2: Campo tipo_area obrigatório
    if (!body.tipo_area) {
      return NextResponse.json({ 
        error: "O campo 'tipo_area' é obrigatório. Deve ser 'elétrica' ou 'mecânica'." 
      }, { status: 400 })
    }

    // Validação 3: tipo_area deve ser válido
    const normalizedArea = body.tipo_area.toLowerCase().trim()
    if (!VALID_AREAS.includes(normalizedArea)) {
      return NextResponse.json({ 
        error: `Tipo de área inválido. Valores aceitos: ${VALID_AREAS.join(", ")}` 
      }, { status: 400 })
    }

    // Validação 4: Se não for admin, o usuário só pode criar chamados da sua área
    if (user.role !== "admin" && user.area && user.area.toLowerCase() !== normalizedArea) {
      return NextResponse.json({ 
        error: `Você só pode criar chamados da área ${user.area}. Acesso negado para criar chamados da área ${normalizedArea}.` 
      }, { status: 403 })
    }

    // Validação 5: machine_id e machine_name obrigatórios
    if (!body.machine_id || !body.machine_name) {
      return NextResponse.json({ 
        error: "Os campos 'machine_id' e 'machine_name' são obrigatórios." 
      }, { status: 400 })
    }

    // Validação 6: description obrigatória
    if (!body.description || body.description.trim() === "") {
      return NextResponse.json({ 
        error: "O campo 'description' é obrigatório e não pode estar vazio." 
      }, { status: 400 })
    }

    const tickets = readDB(MAINTENANCE_DB)
    
    const newTicket = {
      id: tickets.length > 0 ? Math.max(...tickets.map(t => t.id), 0) + 1 : 1,
      machine_id: body.machine_id,
      machine_name: body.machine_name,
      description: body.description.trim(),
      tipo_area: normalizedArea,
      status: "Pendente",
      priority: body.priority || "Média",
      created_at: new Date().toISOString(),
      created_by: user.id,
      created_by_name: user.name,
      technician: null,
      started_at: null,
      resolved_at: null,
      problem_found: null,
      solution_applied: null,
      observations: null
    }
    
    tickets.push(newTicket)
    writeDB(MAINTENANCE_DB, tickets)

    // Registrar auditoria
    logAudit("CREATE_MAINTENANCE_TICKET", {
      ticket_id: newTicket.id,
      area: normalizedArea,
      machine_id: body.machine_id,
      description: body.description.substring(0, 100)
    }, user.id, user.name)

    return NextResponse.json(newTicket, { status: 201 })
  } catch (error) {
    console.error("Erro no POST /api/maintenance:", error)
    return NextResponse.json({ error: "Erro ao criar chamado" }, { status: 500 })
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json()
    const { id, action, problem_found, solution_applied, observations } = body

    const user = await getAuthenticatedUser(request)
    if (!user) {
      return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
    }

    let tickets = readDB(MAINTENANCE_DB)
    const ticketIndex = tickets.findIndex(t => t.id === id)
    if (ticketIndex === -1) {
      return NextResponse.json({ error: "Chamado não encontrado" }, { status: 404 })
    }

    const ticket = tickets[ticketIndex]

    // VALIDAÇÃO CRÍTICA: Apenas usuários da mesma área (ou admin) podem interagir
    if (user.role !== "admin" && user.area) {
      const userArea = user.area.toLowerCase()
      const ticketArea = ticket.tipo_area?.toLowerCase()
      
      if (userArea !== ticketArea) {
        logAudit("UNAUTHORIZED_TICKET_ACCESS_ATTEMPT", {
          ticket_id: id,
          user_area: userArea,
          ticket_area: ticketArea,
          action: action
        }, user.id, user.name)

        return NextResponse.json({ 
          error: `Acesso negado. Este chamado é da área '${ticket.tipo_area}' e você é da área '${user.area}'. Apenas técnicos da mesma área podem interagir com este chamado.` 
        }, { status: 403 })
      }
    }

    if (action === "assume") {
      // Validação: Não pode assumir um chamado já em andamento
      if (ticket.status === "Em andamento" && ticket.technician && ticket.technician !== user.name) {
        return NextResponse.json({ 
          error: `Este chamado já está sendo atendido por ${ticket.technician}. Não é possível assumir.` 
        }, { status: 409 })
      }

      ticket.status = "Em andamento"
      ticket.technician = user.name
      ticket.started_at = new Date().toISOString()
      writeDB(MAINTENANCE_DB, tickets)

      logAudit("ASSUME_MAINTENANCE_TICKET", {
        ticket_id: id,
        area: ticket.tipo_area,
        machine_id: ticket.machine_id
      }, user.id, user.name)

      return NextResponse.json(ticket)
    } 
    
    if (action === "resolve") {
      // Validação: Não pode resolver sem estar em andamento
      if (ticket.status !== "Em andamento") {
        return NextResponse.json({ 
          error: "Apenas chamados 'Em andamento' podem ser resolvidos." 
        }, { status: 400 })
      }

      // Validação: problem_found e solution_applied obrigatórios
      if (!problem_found || problem_found.trim() === "") {
        return NextResponse.json({ 
          error: "O campo 'problem_found' é obrigatório para resolver o chamado." 
        }, { status: 400 })
      }

      if (!solution_applied || solution_applied.trim() === "") {
        return NextResponse.json({ 
          error: "O campo 'solution_applied' é obrigatório para resolver o chamado." 
        }, { status: 400 })
      }

      // 1. Finalizar o Chamado
      ticket.status = "Resolvido"
      ticket.resolved_at = new Date().toISOString()
      ticket.problem_found = problem_found.trim()
      ticket.solution_applied = solution_applied.trim()
      ticket.observations = observations ? observations.trim() : ""
      ticket.resolved_by = user.id
      ticket.resolved_by_name = user.name

      // 2. Mover para o Histórico
      const history = readDB(HISTORY_DB)
      history.push({ ...ticket })
      writeDB(HISTORY_DB, history)

      // 3. Remover da lista de ativos
      tickets = tickets.filter(t => t.id !== id)
      writeDB(MAINTENANCE_DB, tickets)

      // 4. RESOLVER ALERTA E RESTAURAR MÁQUINA EM TEMPO REAL
      const alerts = readDB(ALERTS_DB)
      const machines = readDB(MACHINES_DB)
      
      // Resolver todos os alertas ativos desta máquina
      const machineAlerts = alerts.filter(a => a.machine_id === ticket.machine_id && a.status === "active")
      machineAlerts.forEach(a => {
        a.status = "resolved"
        a.resolved_at = new Date().toISOString()
      })
      writeDB(ALERTS_DB, alerts)

      // Restaurar status da máquina para 'online'
      const machine = machines.find(m => m.id === ticket.machine_id)
      if (machine) {
        machine.status = "online"
        machine.last_reading = new Date().toISOString()
        writeDB(MACHINES_DB, machines)
      }

      logAudit("RESOLVE_MAINTENANCE_TICKET", {
        ticket_id: id,
        area: ticket.tipo_area,
        machine_id: ticket.machine_id,
        problem: problem_found.substring(0, 100),
        solution: solution_applied.substring(0, 100)
      }, user.id, user.name)

      return NextResponse.json({ 
        message: "Chamado resolvido com sucesso e máquina restaurada", 
        ticket 
      })
    }

    return NextResponse.json({ error: "Ação inválida. Use 'assume' ou 'resolve'." }, { status: 400 })
  } catch (error) {
    console.error("Erro no PATCH /api/maintenance:", error)
    return NextResponse.json({ error: "Erro ao atualizar chamado" }, { status: 500 })
  }
}
