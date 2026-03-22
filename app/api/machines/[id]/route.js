import { NextRequest, NextResponse } from "next/server"

const MOCK_MACHINES = [
  {
    id: 1,
    name: "Extrusora 01",
    type: "Extrusora",
    location: "Linha A",
    status: "online",
    last_reading: new Date().toISOString(),
    manufacturer: "Pirelli Industrial",
    model: "EXT-2000",
    serial_number: "EXT-001-2023",
    installation_date: "2023-01-15",
  },
  {
    id: 2,
    name: "Prensa 02",
    type: "Prensa",
    location: "Linha B",
    status: "online",
    last_reading: new Date().toISOString(),
    manufacturer: "Pirelli Industrial",
    model: "PRN-5000",
    serial_number: "PRN-002-2023",
    installation_date: "2023-02-20",
  },
  {
    id: 3,
    name: "Misturador 03",
    type: "Misturador",
    location: "Linha C",
    status: "alert",
    last_reading: new Date(Date.now() - 5 * 60000).toISOString(),
    manufacturer: "Pirelli Industrial",
    model: "MIX-3000",
    serial_number: "MIX-003-2023",
    installation_date: "2023-03-10",
  },
  {
    id: 4,
    name: "Cortadora 04",
    type: "Cortadora",
    location: "Linha D",
    status: "maintenance",
    last_reading: new Date(Date.now() - 30 * 60000).toISOString(),
    manufacturer: "Pirelli Industrial",
    model: "CRT-1500",
    serial_number: "CRT-004-2023",
    installation_date: "2023-04-05",
  },
  {
    id: 5,
    name: "Empacotadora 05",
    type: "Empacotadora",
    location: "Linha E",
    status: "offline",
    last_reading: new Date(Date.now() - 2 * 60 * 60000).toISOString(),
    manufacturer: "Pirelli Industrial",
    model: "EMP-2500",
    serial_number: "EMP-005-2023",
    installation_date: "2023-05-12",
  },
  {
    id: 6,
    name: "Esteira 06",
    type: "Esteira",
    location: "Linha F",
    status: "online",
    last_reading: new Date().toISOString(),
    manufacturer: "Pirelli Industrial",
    model: "EST-800",
    serial_number: "EST-006-2023",
    installation_date: "2023-06-20",
  },
]

export async function GET(request, { params }) {
  const { id } = await params
  const machineId = Number.parseInt(id)

  const machine = MOCK_MACHINES.find((m) => m.id === machineId)

  if (!machine) {
    return NextResponse.json({ detail: "Máquina não encontrada" }, { status: 404 })
  }

  return NextResponse.json(machine)
}
