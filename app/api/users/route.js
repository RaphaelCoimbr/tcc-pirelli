import { NextResponse } from "next/server"

const mockUsers = [
  {
    id: 1,
    username: "coimbra001",
    name: "Administrador Coimbra",
    email: "admin@pirelli.com",
    role: "admin",
    status: "active",
    last_login: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    created_at: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 2,
    username: "operator01",
    name: "João Silva",
    email: "joao.silva@pirelli.com",
    role: "operator",
    status: "active",
    last_login: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    created_at: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 3,
    username: "operator02",
    name: "Maria Santos",
    email: "maria.santos@pirelli.com",
    role: "operator",
    status: "active",
    last_login: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    created_at: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 4,
    username: "viewer01",
    name: "Carlos Oliveira",
    email: "carlos.oliveira@pirelli.com",
    role: "viewer",
    status: "active",
    last_login: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    created_at: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 5,
    username: "operator03",
    name: "Ana Costa",
    email: "ana.costa@pirelli.com",
    role: "operator",
    status: "inactive",
    last_login: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
    created_at: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000).toISOString(),
  },
]

export async function GET() {
  return NextResponse.json(mockUsers)
}
