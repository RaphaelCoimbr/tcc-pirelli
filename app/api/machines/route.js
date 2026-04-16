import { NextResponse } from "next/server"
import fs from "fs"
import path from "path"

const DB_PATH = path.join(process.cwd(), "lib", "db-mock.json")

function readDB() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      return []
    }
    const data = fs.readFileSync(DB_PATH, "utf8")
    return JSON.parse(data)
  } catch (error) {
    console.error("Erro ao ler banco de dados:", error)
    return []
  }
}

function writeDB(data) {
  try {
    const dir = path.dirname(DB_PATH)
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true })
    }
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2))
    return true
  } catch (error) {
    console.error("Erro ao escrever no banco de dados:", error)
    return false
  }
}

export async function GET() {
  try {
    const machines = readDB()
    return NextResponse.json(machines)
  } catch (error) {
    return NextResponse.json({ error: "Erro ao ler banco de dados" }, { status: 500 })
  }
}

export async function POST(request) {
  try {
    const body = await request.json()
    
    if (!body.name || !body.type || !body.location) {
      return NextResponse.json({ error: "Campos obrigatórios ausentes: name, type, location" }, { status: 400 })
    }

    const machines = readDB()
    
    // Validar se o código (serial_number) já existe
    if (body.serial_number) {
      const codeExists = machines.some(
        m => m.serial_number?.toLowerCase() === body.serial_number.toLowerCase()
      )
      
      if (codeExists) {
        return NextResponse.json(
          { error: "Este código de máquina já existe no sistema. Use um código único." }, 
          { status: 409 }
        )
      }
    }
    
    const newMachine = {
      id: machines.length > 0 ? Math.max(...machines.map(m => m.id)) + 1 : 1,
      name: body.name,
      type: body.type,
      location: body.location,
      status: body.status || "online",
      last_reading: new Date().toISOString(),
      manufacturer: body.manufacturer || "Pirelli Industrial",
      model: body.model || "Genérico",
      serial_number: body.serial_number || `SN-${Date.now()}`,
      installation_date: body.installation_date || new Date().toISOString().split('T')[0]
    }
    
    machines.push(newMachine)
    const success = writeDB(machines)
    
    if (!success) {
      return NextResponse.json({ error: "Erro ao salvar nova máquina no servidor" }, { status: 500 })
    }
    
    return NextResponse.json(newMachine, { status: 201 })
  } catch (error) {
    console.error("Erro no POST /api/machines:", error)
    return NextResponse.json({ error: "Erro interno ao processar criação de máquina" }, { status: 500 })
  }
}
