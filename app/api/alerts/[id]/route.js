import { NextRequest, NextResponse } from "next/server"

export async function PATCH(request, { params }) {
  const { id } = await params
  const body = await request.json()
  const { status } = body

  // Mock update - Em produção, atualizaria no banco de dados
  return NextResponse.json({
    id: Number.parseInt(id),
    status,
    updated_at: new Date().toISOString(),
  })
}
