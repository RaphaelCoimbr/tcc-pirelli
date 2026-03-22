import { NextRequest, NextResponse } from "next/server"

const MOCK_USERS = [
  {
    id: 1,
    name: "Coimbra User",
    email: "coimbra@pirelli.com",
    username: "coimbra001",
    password: "Deuslindo12@",
    role: "admin",
    created_at: new Date().toISOString(),
  },
  {
    id: 2,
    name: "Operador Pirelli",
    email: "operator@pirelli.com",
    username: "operator",
    password: "admin123",
    role: "operator",
    created_at: new Date().toISOString(),
  },
]

export async function POST(request) {
  try {
    const body = await request.json()
    const { email, username, password } = body
    const loginIdentifier = username || email

    const user = MOCK_USERS.find(
      (u) => (u.username === loginIdentifier || u.email === loginIdentifier) && u.password === password,
    )

    if (!user) {
      return NextResponse.json({ detail: "Login ou senha inválidos" }, { status: 401 })
    }

    // Gerar token JWT simples (em produção, use uma biblioteca JWT real)
    const token = Buffer.from(JSON.stringify({ userId: user.id, username: user.username })).toString("base64")

    // Retornar dados do usuário sem a senha
    const { password: _, ...userWithoutPassword } = user

    return NextResponse.json({
      access_token: token,
      token_type: "bearer",
      user: userWithoutPassword,
    })
  } catch (error) {
    return NextResponse.json({ detail: "Erro ao processar login" }, { status: 500 })
  }
}
