import { NextRequest, NextResponse } from "next/server"

const MOCK_USERS = [
  {
    id: 1,
    name: "Administrador Pirelli",
    email: "admin@pirelli.com",
    role: "admin",
    created_at: new Date().toISOString(),
  },
  {
    id: 2,
    name: "Operador Pirelli",
    email: "operator@pirelli.com",
    role: "operator",
    created_at: new Date().toISOString(),
  },
  {
    id: 3,
    name: "Visualizador Pirelli",
    email: "viewer@pirelli.com",
    role: "viewer",
    created_at: new Date().toISOString(),
  },
]

export async function GET(request) {
  try {
    const authHeader = request.headers.get("Authorization")

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ detail: "Token não fornecido" }, { status: 401 })
    }

    const token = authHeader.substring(7)
    const decoded = JSON.parse(Buffer.from(token, "base64").toString())

    const user = MOCK_USERS.find((u) => u.id === decoded.userId)

    if (!user) {
      return NextResponse.json({ detail: "Usuário não encontrado" }, { status: 404 })
    }

    return NextResponse.json(user)
  } catch (error) {
    return NextResponse.json({ detail: "Token inválido" }, { status: 401 })
  }
}
