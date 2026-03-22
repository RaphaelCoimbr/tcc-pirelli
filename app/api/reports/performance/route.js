import { NextResponse } from "next/server"

export async function GET() {
  // Generate mock performance data for the last 7 days
  const data = Array.from({ length: 7 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - i))
    return {
      date: date.toISOString().split("T")[0],
      efficiency: 75 + Math.random() * 20,
      uptime: 80 + Math.random() * 15,
      output: 1000 + Math.random() * 500,
    }
  })

  return NextResponse.json(data)
}
