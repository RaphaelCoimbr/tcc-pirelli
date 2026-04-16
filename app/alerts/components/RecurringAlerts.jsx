"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { AlertTriangle, TrendingUp } from "lucide-react"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"

const severityColors = {
  critical: "text-red-400",
  high: "text-orange-400",
  medium: "text-yellow-400",
  low: "text-blue-400",
}

export function RecurringAlerts({ recurringAlerts }) {
  if (recurringAlerts.length === 0) {
    return null
  }

  return (
    <Card className="bg-gray-900 border-gray-800">
      <CardHeader>
        <CardTitle className="text-white flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-orange-400" />
          Alertas Recorrentes
          <Badge variant="outline" className="ml-2 bg-orange-900/30 text-orange-400 border-orange-900">
            {recurringAlerts.length}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {recurringAlerts.slice(0, 5).map((alert, index) => (
            <div
              key={index}
              className="p-4 bg-gray-800 rounded-lg border border-gray-700 hover:border-gray-600 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3 flex-1">
                  <div className={`p-2 rounded-full bg-gray-900 ${severityColors[alert.severity]}`}>
                    <AlertTriangle className="w-4 h-4" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-white font-semibold mb-1">{alert.type}</h4>
                    <p className="text-sm text-gray-400">{alert.machine}</p>
                    <p className="text-xs text-gray-500 mt-2">
                      Última ocorrência:{" "}
                      {format(new Date(alert.lastOccurrence), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-orange-400">{alert.count}x</div>
                  <p className="text-xs text-gray-500">ocorrências</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {recurringAlerts.length > 5 && (
          <p className="text-sm text-gray-500 text-center mt-4">
            E mais {recurringAlerts.length - 5} alertas recorrentes...
          </p>
        )}
      </CardContent>
    </Card>
  )
}
