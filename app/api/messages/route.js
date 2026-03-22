import { NextRequest, NextResponse } from "next/server"

// Mock database
const messagesDB = [
  {
    id: 1,
    sender: "João Silva (Operador)",
    recipient: "Elétrica",
    content: "Extrusora 05 apresentando falha no sensor de temperatura. Necessário verificação urgente.",
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    read: true,
    urgent: true,
  },
  {
    id: 2,
    sender: "Elétrica",
    recipient: "João Silva (Operador)",
    content: "Equipe a caminho. Chegamos em 10 minutos.",
    timestamp: new Date(Date.now() - 3000000).toISOString(),
    read: true,
    urgent: false,
  },
  {
    id: 3,
    sender: "Maria Santos (Supervisora)",
    recipient: "Elétrica",
    content: "Prensa 07 com vibração anormal. Pode verificar quando possível?",
    timestamp: new Date(Date.now() - 1800000).toISOString(),
    read: false,
    urgent: false,
  },
]

export async function GET() {
  return NextResponse.json(messagesDB)
}

export async function POST(request) {
  try {
    const { content, urgent } = await request.json()

    const newMessage = {
      id: messagesDB.length + 1,
      sender: "Você",
      recipient: "Elétrica",
      content,
      timestamp: new Date().toISOString(),
      read: false,
      urgent: urgent || false,
    }

    messagesDB.push(newMessage)

    // Simular resposta automática da equipe
    setTimeout(() => {
      const response = {
        id: messagesDB.length + 1,
        sender: "Elétrica",
        recipient: "Você",
        content: "Recebido! Vamos verificar e retornar em breve.",
        timestamp: new Date().toISOString(),
        read: false,
        urgent: false,
      }
      messagesDB.push(response)
    }, 5000)

    return NextResponse.json(newMessage)
  } catch (error) {
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 })
  }
}
