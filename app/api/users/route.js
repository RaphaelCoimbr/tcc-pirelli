import { NextResponse } from "next/server"
import fs from "fs"
import path from "path"

const USERS_DB = path.join(process.cwd(), "lib", "users-db.json")
const AUDIT_LOGS = path.join(process.cwd(), "lib", "audit-logs.json")

function readDB(filePath) {
  try {
    if (!fs.existsSync(filePath)) return []
    return JSON.parse(fs.readFileSync(filePath, "utf8"))
  } catch (error) {
    return []
  }
}

function writeDB(filePath, data) {
  try {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2))
    return true
  } catch (error) {
    return false
  }
}

function logAudit(action, details, userId, username) {
  const logs = readDB(AUDIT_LOGS)
  const newLog = {
    id: logs.length > 0 ? Math.max(...logs.map(l => l.id)) + 1 : 1,
    action,
    details,
    userId,
    username,
    timestamp: new Date().toISOString()
  }
  logs.push(newLog)
  writeDB(AUDIT_LOGS, logs)
}

export async function GET(request) {
  const users = readDB(USERS_DB)
  // Remover senhas antes de enviar
  const usersWithoutPasswords = users.map(({ password, ...user }) => user)
  return NextResponse.json(usersWithoutPasswords)
}

export async function POST(request) {
  try {
    const body = await request.json()
    const { requesterId, requesterUsername, adminPassword, ...userData } = body
    const users = readDB(USERS_DB)

    // Verificar se quem está criando é master (em produção, verificaríamos token)
    const requester = users.find(u => u.id === requesterId || u.username === requesterUsername)
    
    // Se não encontrar pelo ID, tenta pelo username (fallback de segurança)
    if (!requester || (!requester.is_master && requester.role !== 'admin')) {
      return NextResponse.json({ error: "Acesso negado: Apenas administradores master podem criar usuários" }, { status: 403 })
    }

    // Validar senha do administrador (normalizando para evitar erros de espaços)
    if (!adminPassword || requester.password.trim() !== adminPassword.trim()) {
      return NextResponse.json({ error: "Senha de administrador inválida" }, { status: 401 })
    }

    // Verificar duplicatas de username ou email
    if (users.some(u => u.username === userData.username)) {
      return NextResponse.json({ error: "Este nome de usuário já está em uso" }, { status: 400 })
    }
    if (users.some(u => u.email === userData.email)) {
      return NextResponse.json({ error: "Este email já está em uso" }, { status: 400 })
    }

    const newUser = {
      id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
      ...userData,
      status: userData.status || "active",
      is_master: userData.is_master || false,
      created_at: new Date().toISOString()
    }

    users.push(newUser)
    writeDB(USERS_DB, users)
    
    logAudit("CREATE_USER", `Usuário ${newUser.username} criado`, requesterId, requesterUsername)
    
    // Remover senha da resposta
    const { password, ...userResponse } = newUser
    return NextResponse.json(userResponse, { status: 201 })
  } catch (error) {
    return NextResponse.json({ error: "Erro ao criar usuário" }, { status: 500 })
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json()
    const { id, requesterId, requesterUsername, ...updates } = body
    const users = readDB(USERS_DB)

    const requester = users.find(u => u.id === requesterId)
    if (!requester || !requester.is_master) {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 })
    }

    const userIndex = users.findIndex(u => u.id === id)
    if (userIndex === -1) return NextResponse.json({ error: "Usuário não encontrado" }, { status: 404 })

    const updatedUser = { ...users[userIndex], ...updates }
    users[userIndex] = updatedUser
    writeDB(USERS_DB, users)

    logAudit("UPDATE_USER", `Usuário ${updatedUser.username} atualizado`, requesterId, requesterUsername)

    return NextResponse.json(updatedUser)
  } catch (error) {
    return NextResponse.json({ error: "Erro ao atualizar usuário" }, { status: 500 })
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url)
    const id = parseInt(searchParams.get("id"))
    const requesterId = parseInt(searchParams.get("requesterId"))
    const requesterUsername = searchParams.get("requesterUsername")
    const adminPassword = searchParams.get("adminPassword")

    const users = readDB(USERS_DB)
    const requester = users.find(u => u.id === requesterId || u.username === requesterUsername)
    
    if (!requester || (!requester.is_master && requester.role !== 'admin')) {
      return NextResponse.json({ error: "Acesso negado: Apenas administradores master podem excluir usuários" }, { status: 403 })
    }

    // Validar senha do administrador (normalizando para evitar erros de espaços)
    if (!adminPassword || requester.password.trim() !== adminPassword.trim()) {
      return NextResponse.json({ error: "Senha de administrador inválida" }, { status: 401 })
    }

    const userToDelete = users.find(u => u.id === id)
    if (!userToDelete) return NextResponse.json({ error: "Usuário não encontrado" }, { status: 404 })

    if (userToDelete.is_master) {
      return NextResponse.json({ error: "Não é possível excluir o administrador master" }, { status: 400 })
    }

    const filteredUsers = users.filter(u => u.id !== id)
    writeDB(USERS_DB, filteredUsers)

    logAudit("DELETE_USER", `Usuário ${userToDelete.username} excluído`, requesterId, requesterUsername)

    return NextResponse.json({ message: "Usuário excluído com sucesso" })
  } catch (error) {
    return NextResponse.json({ error: "Erro ao excluir usuário" }, { status: 500 })
  }
}
