import { NextRequest, NextResponse } from "next/server"
import fs from "fs"
import path from "path"

const USERS_DB = path.join(process.cwd(), "lib", "users-db.json")
const AUDIT_LOGS = path.join(process.cwd(), "lib", "audit-logs.json")

function readUsers() {
  try {
    if (!fs.existsSync(USERS_DB)) return []
    return JSON.parse(fs.readFileSync(USERS_DB, "utf8"))
  } catch (error) {
    return []
  }
}

function readAuditLogs() {
  try {
    if (!fs.existsSync(AUDIT_LOGS)) return []
    return JSON.parse(fs.readFileSync(AUDIT_LOGS, "utf8"))
  } catch (error) {
    return []
  }
}

function writeAuditLogs(logs) {
  try {
    fs.writeFileSync(AUDIT_LOGS, JSON.stringify(logs, null, 2))
  } catch (error) {
    console.error("Erro ao escrever logs de auditoria:", error)
  }
}

function logAudit(action, details, userId, username) {
  try {
    const logs = readAuditLogs()
    const newLog = {
      id: logs.length > 0 ? Math.max(...logs.map(l => l.id), 0) + 1 : 1,
      action,
      details,
      userId,
      username,
      timestamp: new Date().toISOString()
    }
    logs.push(newLog)
    writeAuditLogs(logs)
  } catch (e) {
    console.error("Erro ao registrar auditoria:", e)
  }
}

export async function POST(request) {
  try {
    const body = await request.json()
    const { email, username, password, action, targetUserId, requesterId, adminPassword } = body
    const users = readUsers()

    // ===== MODO 1: ASSUMIR CONTA (SEM SENHA) =====
    if (action === "impersonate") {
      // Verificar se quem está pedindo é um administrador
      const requester = users.find(u => u.id === requesterId)
      
      if (!requester || requester.role !== "admin") {
        logAudit("IMPERSONATE_FAILED_UNAUTHORIZED", {
          target_user_id: targetUserId,
          reason: "Requerente não é administrador"
        }, requesterId, requester?.name || "unknown")

        return NextResponse.json({ 
          error: "Apenas administradores podem assumir contas de usuários." 
        }, { status: 403 })
      }

      const targetUser = users.find(u => u.id === targetUserId)
      if (!targetUser) {
        logAudit("IMPERSONATE_FAILED_NOT_FOUND", {
          target_user_id: targetUserId
        }, requester.id, requester.name)

        return NextResponse.json({ 
          error: "Usuário alvo não encontrado" 
        }, { status: 404 })
      }

      // Validação: Admin não pode assumir outra conta admin
      if (targetUser.role === "admin") {
        logAudit("IMPERSONATE_FAILED_ADMIN_RESTRICTION", {
          target_user_id: targetUserId,
          target_user_name: targetUser.name,
          reason: "Não é permitido assumir conta de outro administrador"
        }, requester.id, requester.name)

        return NextResponse.json({ 
          error: "Não é permitido assumir a conta de outro administrador." 
        }, { status: 403 })
      }

      // Gerar token de impersonação
      const token = Buffer.from(JSON.stringify({ 
        userId: targetUser.id, 
        username: targetUser.username,
        impersonated: true,
        original_user_id: requester.id,
        original_username: requester.username
      })).toString("base64")

      const { password: _, ...userWithoutPassword } = targetUser

      logAudit("IMPERSONATE_SUCCESS", {
        target_user_id: targetUser.id,
        target_user_name: targetUser.name,
        target_user_area: targetUser.area,
        impersonation_type: "ASSUME_ACCOUNT"
      }, requester.id, requester.name)

      return NextResponse.json({
        access_token: token,
        token_type: "bearer",
        user: userWithoutPassword,
        isImpersonated: true,
        impersonation_type: "ASSUME_ACCOUNT",
        original_user: {
          id: requester.id,
          name: requester.name,
          username: requester.username
        }
      })
    }

    // ===== MODO 2: LOGIN REAL DO ADMIN COM CREDENCIAIS DE USUÁRIO COMUM =====
    if (action === "admin_real_login") {
      // Verificar se quem está pedindo é um administrador
      const requester = users.find(u => u.id === requesterId)
      
      if (!requester || requester.role !== "admin") {
        logAudit("ADMIN_REAL_LOGIN_FAILED_UNAUTHORIZED", {
          target_email: email,
          target_username: username,
          reason: "Requerente não é administrador"
        }, requesterId, "unknown")

        return NextResponse.json({ 
          error: "Apenas administradores podem realizar login real como outro usuário." 
        }, { status: 403 })
      }

      // Validar credenciais do usuário comum
      const loginIdentifier = username || email
      const targetUser = users.find(
        (u) => (u.username === loginIdentifier || u.email === loginIdentifier) && u.password === password
      )

      if (!targetUser) {
        logAudit("ADMIN_REAL_LOGIN_FAILED_INVALID_CREDENTIALS", {
          target_identifier: loginIdentifier
        }, requester.id, requester.name)

        return NextResponse.json({ 
          error: "Credenciais do usuário inválidas" 
        }, { status: 401 })
      }

      // Validação: Admin não pode fazer login real como outro admin
      if (targetUser.role === "admin") {
        logAudit("ADMIN_REAL_LOGIN_FAILED_ADMIN_RESTRICTION", {
          target_user_id: targetUser.id,
          target_user_name: targetUser.name,
          reason: "Não é permitido fazer login real como outro administrador"
        }, requester.id, requester.name)

        return NextResponse.json({ 
          error: "Não é permitido fazer login real como outro administrador." 
        }, { status: 403 })
      }

      if (targetUser.status !== "active") {
        logAudit("ADMIN_REAL_LOGIN_FAILED_INACTIVE_USER", {
          target_user_id: targetUser.id,
          target_user_name: targetUser.name
        }, requester.id, requester.name)

        return NextResponse.json({ 
          error: "Conta do usuário está desativada" 
        }, { status: 403 })
      }

      // Gerar token de login real
      const token = Buffer.from(JSON.stringify({ 
        userId: targetUser.id, 
        username: targetUser.username,
        impersonated: true,
        original_user_id: requester.id,
        original_username: requester.username
      })).toString("base64")

      const { password: _, ...userWithoutPassword } = targetUser

      logAudit("ADMIN_REAL_LOGIN_SUCCESS", {
        target_user_id: targetUser.id,
        target_user_name: targetUser.name,
        target_user_area: targetUser.area,
        impersonation_type: "REAL_LOGIN"
      }, requester.id, requester.name)

      return NextResponse.json({
        access_token: token,
        token_type: "bearer",
        user: userWithoutPassword,
        isImpersonated: true,
        impersonation_type: "REAL_LOGIN",
        original_user: {
          id: requester.id,
          name: requester.name,
          username: requester.username
        }
      })
    }

    // ===== LOGIN NORMAL =====
    const loginIdentifier = username || email
    const user = users.find(
      (u) => (u.username === loginIdentifier || u.email === loginIdentifier) && u.password === password
    )

    if (!user) {
      logAudit("LOGIN_FAILED_INVALID_CREDENTIALS", {
        identifier: loginIdentifier
      }, null, null)

      return NextResponse.json({ 
        error: "Usuário ou senha inválidos" 
      }, { status: 401 })
    }

    if (user.status !== "active") {
      logAudit("LOGIN_FAILED_INACTIVE_ACCOUNT", {
        user_id: user.id,
        user_name: user.name
      }, user.id, user.name)

      return NextResponse.json({ 
        error: "Conta desativada" 
      }, { status: 403 })
    }

    const token = Buffer.from(JSON.stringify({ 
      userId: user.id, 
      username: user.username 
    })).toString("base64")

    const { password: _, ...userWithoutPassword } = user

    logAudit("LOGIN_SUCCESS", {
      user_id: user.id,
      user_name: user.name,
      user_area: user.area
    }, user.id, user.name)

    return NextResponse.json({
      access_token: token,
      token_type: "bearer",
      user: userWithoutPassword
    })
  } catch (error) {
    console.error("Erro ao processar login:", error)
    return NextResponse.json({ 
      error: "Erro ao processar login" 
    }, { status: 500 })
  }
}
