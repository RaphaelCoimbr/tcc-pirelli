import { NextResponse } from "next/server"

export async function GET() {
  const stats = {
    total_machines: 12,
    online_machines: 9,
    offline_machines: 1,
    maintenance_machines: 2,
    alert_machines: 3,
    active_alerts: 8,
    critical_alerts: 2,
  }

  return NextResponse.json(stats)
}
