import { NextRequest, NextResponse } from "next/server"
import fs from "fs"
import path from "path"

const USERS_DB = path.join(process.cwd(), "lib", "users-db.json")

function readUsers() {
  try {
    if (!fs.existsSync(USERS_DB)) return []
    return JSON.parse(fs.readFileSync(USERS_DB, "utf8"))
  } catch (error) {
    return []
  }
}

export async function GET(request) {
  try {
    const authHeader = request.headers.get("Authorization")

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ detail: "Token não fornecido" }, { status: 401 })
    }

    const token = authHeader.substring(7)
    const decoded = JSON.parse(Buffer.from(token, "base64").toString())

    const users = readUsers()
    const user = users.find((u) => u.id === decoded.userId)

    if (!user) {
      return NextResponse.json({ detail: "Usuário não encontrado" }, { status: 404 })
    }

    const { password: _, ...userWithoutPassword } = user
    return NextResponse.json(userWithoutPassword)
  } catch (error) {
    return NextResponse.json({ detail: "Token inválido" }, { status: 401 })
  }
}
