import { NextRequest, NextResponse } from "next/server"

export async function GET(request, { params }) {
  const { id } = await params
  const machineId = Array.isArray(id) ? id[0] : id
  const { searchParams } = new URL(request.url)
  const limit = Number.parseInt(searchParams.get("limit") || "20")

  const readings = Array.from({ length: limit }, (_, i) => {
    const timestamp = new Date(Date.now() - (limit - i) * 60000)

    // Simulate different states based on the ID of the machine
    const machineState = Number.parseInt(machineId || "0") % 6

    let baseTemp, basePressure, baseVibration, baseSpeed

    switch (machineState) {
      case 0: // Machine in optimal state
        baseTemp = 68
        basePressure = 47
        baseVibration = 2.5
        baseSpeed = 1300
        break
      case 1: // Machine with elevated temperature
        baseTemp = 78
        basePressure = 46
        baseVibration = 3.2
        baseSpeed = 1250
        break
      case 2: // Machine with high vibration
        baseTemp = 70
        basePressure = 48
        baseVibration = 6.5
        baseSpeed = 1400
        break
      case 3: // Machine in critical state
        baseTemp = 88
        basePressure = 62
        baseVibration = 8.2
        baseSpeed = 1850
        break
      case 4: // Machine with low speed
        baseTemp = 65
        basePressure = 44
        baseVibration = 3.0
        baseSpeed = 750
        break
      default: // Normal machine with small variations
        baseTemp = 72
        basePressure = 50
        baseVibration = 4.2
        baseSpeed = 1500
    }

    // Add temporal variation to simulate changes
    const variation = Math.sin(i / 5) * 3

    return {
      temperature: baseTemp + Math.random() * 4 - 2 + variation,
      pressure: basePressure + Math.random() * 3 - 1.5 + variation * 0.5,
      vibration: Math.max(0, baseVibration + Math.random() * 1 - 0.5 + variation * 0.2),
      speed: baseSpeed + Math.random() * 100 - 50 + variation * 10,
      timestamp: timestamp.toISOString(),
    }
  })

  return NextResponse.json(readings)
}
