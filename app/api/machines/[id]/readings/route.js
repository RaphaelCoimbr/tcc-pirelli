import { NextResponse } from "next/server"
import { calculatePower } from "@/lib/monitoring-rules-440v"

export async function GET(request, { params }) {
  const { id } = await params
  const { searchParams } = new URL(request.url)
  const limit = parseInt(searchParams.get("limit") || "50")

  // Gerar dados simulados baseados no ID da máquina
  const readings = []
  const now = new Date()
  const machineId = parseInt(id)

  for (let i = 0; i < limit; i++) {
    const timestamp = new Date(now.getTime() - i * 60 * 1000).toISOString()

    // Lógica de simulação variada por máquina - AGORA EM 440V
    let temperature, pressure, vibration, speed, voltage, current, power

    if (machineId % 6 === 1) {
      // Máquina em estado ideal (440V normal)
      temperature = 72 + Math.random() * 5
      pressure = 115 + Math.random() * 10
      vibration = 1.5 + Math.random() * 0.5
      speed = 1450 + Math.random() * 20
      voltage = 440 + Math.random() * 10 // 440V ± 5V
      current = 45 + Math.random() * 5 // 45A (normal)
    } else if (machineId % 6 === 2) {
      // Temperatura elevada (440V, corrente normal)
      temperature = 95 + Math.random() * 15
      pressure = 130 + Math.random() * 15
      vibration = 2.5 + Math.random() * 1.5
      speed = 1420 + Math.random() * 30
      voltage = 438 + Math.random() * 4
      current = 52 + Math.random() * 4 // 52A
    } else if (machineId % 6 === 3) {
      // Vibração crítica + Corrente alta (Possível falha mecânica)
      temperature = 80 + Math.random() * 10
      pressure = 110 + Math.random() * 10
      vibration = 6.5 + Math.random() * 3
      speed = 1400 + Math.random() * 50
      voltage = 442 + Math.random() * 3
      current = 85 + Math.random() * 8 // 85A - Sobrecarga leve
    } else if (machineId % 6 === 4) {
      // Oscilação de Tensão (Falha elétrica)
      temperature = 70 + Math.random() * 5
      pressure = 100 + Math.random() * 5
      vibration = 1.2 + Math.random() * 0.3
      speed = 1350 + Math.random() * 100
      voltage = 380 + Math.random() * 80 // Grande oscilação 380-460V
      current = 35 + Math.random() * 15 // Corrente variável
    } else if (machineId % 6 === 5) {
      // Sobrecarga crítica / Esforço mecânico extremo
      temperature = 85 + Math.random() * 10
      pressure = 140 + Math.random() * 20
      vibration = 3.0 + Math.random() * 1.0
      speed = 900 + Math.random() * 100
      voltage = 440 + Math.random() * 2
      current = 105 + Math.random() * 8 // 105A - SOBRECARGA CRÍTICA (>100A)
    } else {
      // Padrão aleatório estável (440V normal)
      temperature = 75 + Math.random() * 8
      pressure = 120 + Math.random() * 12
      vibration = 2.0 + Math.random() * 0.8
      speed = 1440 + Math.random() * 25
      voltage = 441 + Math.random() * 3
      current = 48 + Math.random() * 3 // 48A (normal)
    }

    // Cálculo correto de potência trifásica: P = √3 × V × I × 0.92
    power = calculatePower(voltage, current)

    readings.push({
      id: i,
      machine_id: machineId,
      temperature: parseFloat(temperature.toFixed(1)),
      pressure: parseFloat(pressure.toFixed(1)),
      vibration: parseFloat(vibration.toFixed(2)),
      speed: parseFloat(speed.toFixed(0)),
      voltage: parseFloat(voltage.toFixed(1)),
      current: parseFloat(current.toFixed(1)),
      power: parseFloat(power.toFixed(2)),
      timestamp,
    })
  }

  return NextResponse.json(readings)
}
