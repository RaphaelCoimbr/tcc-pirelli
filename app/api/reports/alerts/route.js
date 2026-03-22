import { NextResponse } from "next/server"

export async function GET() {
  // Generate mock alert distribution data
  const data = [
    { severity: "critical", count: 12 },
    { severity: "high", count: 28 },
    { severity: "medium", count: 45 },
    { severity: "low", count: 63 },
  ]

  return NextResponse.json(data)
}
