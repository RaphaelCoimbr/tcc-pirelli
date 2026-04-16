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

export async function GET(request, { params }) {
  try {
    const { id } = await params
    const machineId = Number.parseInt(id)
    const machines = readDB()
    const machine = machines.find((m) => m.id === machineId)

    if (!machine) {
      return NextResponse.json({ detail: "Máquina não encontrada" }, { status: 404 })
    }

    return NextResponse.json(machine)
  } catch (error) {
    return NextResponse.json({ error: "Erro ao buscar máquina" }, { status: 500 })
  }
}

export async function PATCH(request, { params }) {
  try {
    const { id } = await params
    const machineId = Number.parseInt(id)
    const body = await request.json()
    const machines = readDB()
    
    const index = machines.findIndex((m) => m.id === machineId)
    if (index === -1) {
      return NextResponse.json({ detail: "Máquina não encontrada" }, { status: 404 })
    }

    machines[index] = { ...machines[index], ...body }
    const success = writeDB(machines)
    
    if (!success) {
      return NextResponse.json({ error: "Erro ao salvar alterações" }, { status: 500 })
    }

    return NextResponse.json(machines[index])
  } catch (error) {
    return NextResponse.json({ error: "Erro ao atualizar máquina" }, { status: 500 })
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params
    const machineId = Number.parseInt(id)
    const machines = readDB()
    
    const filteredMachines = machines.filter((m) => m.id !== machineId)
    if (filteredMachines.length === machines.length) {
      return NextResponse.json({ detail: "Máquina não encontrada" }, { status: 404 })
    }

    const success = writeDB(filteredMachines)
    if (!success) {
      return NextResponse.json({ error: "Erro ao excluir máquina" }, { status: 500 })
    }

    return NextResponse.json({ message: "Máquina excluída com sucesso" })
  } catch (error) {
    return NextResponse.json({ error: "Erro ao excluir máquina" }, { status: 500 })
  }
}
