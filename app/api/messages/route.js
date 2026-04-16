import { NextRequest, NextResponse } from "next/server"
import fs from "fs"
import path from "path"

const MESSAGES_FILE = path.join(process.cwd(), "lib", "messages-db.json")

// Inicializar arquivo se não existir
if (!fs.existsSync(MESSAGES_FILE)) {
  const initialMessages = [
    {
      id: 1,
      sender: "Elétrica",
      recipient: "Você",
      content: "Olá, a manutenção na Prensa 02 foi concluída com sucesso.",
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      read: true,
      urgent: false,
    },
    {
      id: 2,
      sender: "Você",
      recipient: "Elétrica",
      content: "Ótimo, vou testar a máquina agora.",
      timestamp: new Date(Date.now() - 3000000).toISOString(),
      read: true,
      urgent: false,
    },
    {
      id: 3,
      sender: "Elétrica",
      recipient: "Você",
      content: "Qualquer problema nos avise imediatamente.",
      timestamp: new Date(Date.now() - 2400000).toISOString(),
      read: false,
      urgent: true,
    },
  ]
  fs.writeFileSync(MESSAGES_FILE, JSON.stringify(initialMessages, null, 2))
}

function readMessages() {
  try {
    return JSON.parse(fs.readFileSync(MESSAGES_FILE, "utf8"))
  } catch (e) {
    return []
  }
}

function writeMessages(messages) {
  fs.writeFileSync(MESSAGES_FILE, JSON.stringify(messages, null, 2))
}

export async function GET() {
  const messages = readMessages()
  return NextResponse.json(messages)
}

export async function POST(request) {
  try {
    const { content, urgent } = await request.json()
    const messages = readMessages()

    const newMessage = {
      id: Date.now(),
      sender: "Você",
      recipient: "Elétrica",
      content,
      timestamp: new Date().toISOString(),
      read: true,
      urgent: !!urgent,
    }

    messages.push(newMessage)
    writeMessages(messages)

    // Simular resposta automática da equipe elétrica (em um ambiente real seria um webhook ou socket)
    // Aqui apenas simulamos a persistência da resposta após um delay
    setTimeout(() => {
      try {
        const currentMessages = JSON.parse(fs.readFileSync(MESSAGES_FILE, "utf8"))
        const autoReply = {
          id: Date.now() + 1,
          sender: "Elétrica",
          recipient: "Você",
          content: urgent 
            ? "Recebemos seu chamado urgente. Um técnico está se deslocando para o local agora." 
            : "Mensagem recebida. Verificaremos em breve e daremos um retorno.",
          timestamp: new Date().toISOString(),
          read: false,
          urgent: false,
        }
        currentMessages.push(autoReply)
        fs.writeFileSync(MESSAGES_FILE, JSON.stringify(currentMessages, null, 2))
      } catch (e) {
        console.error("Error in auto-reply:", e)
      }
    }, 3000)

    return NextResponse.json(newMessage)
  } catch (error) {
    return NextResponse.json({ error: "Failed to process message" }, { status: 500 })
  }
}
