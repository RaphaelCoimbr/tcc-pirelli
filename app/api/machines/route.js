import { NextResponse } from "next/server"

const MOCK_MACHINES = [
  {
    id: 1,
    name: "Extrusora 01",
    type: "Extrusora",
    location: "Linha A",
    status: "online",
    last_reading: new Date().toISOString(),
  },
  {
    id: 2,
    name: "Prensa 02",
    type: "Prensa",
    location: "Linha B",
    status: "online",
    last_reading: new Date(Date.now() - 300000).toISOString(),
  },
  {
    id: 3,
    name: "Misturador 03",
    type: "Misturador",
    location: "Linha A",
    status: "maintenance",
    last_reading: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: 4,
    name: "Extrusora 04",
    type: "Extrusora",
    location: "Linha C",
    status: "online",
    last_reading: new Date().toISOString(),
  },
  {
    id: 5,
    name: "Vulcanizadora 05",
    type: "Vulcanizadora",
    location: "Linha B",
    status: "offline",
    last_reading: new Date(Date.now() - 7200000).toISOString(),
  },
  {
    id: 6,
    name: "Cortadora 06",
    type: "Cortadora",
    location: "Linha A",
    status: "alert",
    last_reading: new Date(Date.now() - 600000).toISOString(),
  },
  {
    id: 7,
    name: "Extrusora 07",
    type: "Extrusora",
    location: "Linha C",
    status: "online",
    last_reading: new Date().toISOString(),
  },
  {
    id: 8,
    name: "Prensa 08",
    type: "Prensa",
    location: "Linha B",
    status: "online",
    last_reading: new Date(Date.now() - 180000).toISOString(),
  },
  {
    id: 9,
    name: "Misturador 09",
    type: "Misturador",
    location: "Linha A",
    status: "alert",
    last_reading: new Date(Date.now() - 900000).toISOString(),
  },
  {
    id: 10,
    name: "Vulcanizadora 10",
    type: "Vulcanizadora",
    location: "Linha C",
    status: "online",
    last_reading: new Date().toISOString(),
  },
  {
    id: 11,
    name: "Cortadora 11",
    type: "Cortadora",
    location: "Linha B",
    status: "online",
    last_reading: new Date(Date.now() - 420000).toISOString(),
  },
  {
    id: 12,
    name: "Extrusora 12",
    type: "Extrusora",
    location: "Linha A",
    status: "alert",
    last_reading: new Date(Date.now() - 1200000).toISOString(),
  },
]

export async function GET() {
  return NextResponse.json(MOCK_MACHINES)
}
