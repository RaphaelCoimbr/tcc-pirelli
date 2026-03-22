"use client"

import { Card, CardContent, CardHeader, CardTitle } from "./ui/card"
import { Badge } from "./ui/badge"
import { Button } from "./ui/button"
import { AlertTriangle, RefreshCw, XCircle, TrendingUp } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"
import Link from "next/link"

const severityConfig = {
  critical: { 
    label: "Crítico", 
    className: "bg-red-900/30 text-red-400 border-red-900",
    icon: AlertTriangle,
    color: "text-red-400"
  },
  high: { 
    label: "Alto", 
    className: "bg-orange-900/30 text-orange-400 border-orange-900",
    icon: AlertTriangle,
    color: "text-orange-400"
  },
  medium: { 
    label: "Médio", 
    className: "bg-yellow-900/30 text-yellow-400 border-yellow-900",
    icon: AlertTriangle,
    color: "text-yellow-400"
  },
  low: { 
    label: "Baixo", 
    className: "bg-blue-900/30 text-blue-400 border-blue-900",
    icon: AlertTriangle,
    color: "text-blue-400"
  },
}

export function AlertsWidget({
  alerts,
  onRefresh,
}) {
  const criticalCount = alerts.filter(a => a.severity === "critical").length
  const highCount = alerts.filter(a => a.severity === "high").length

  return (
    <Card className="bg-gray-900 border-gray-800 hover:border-gray-700 transition-colors">
      <CardHeader>
        <CardTitle className="text-white flex items-center justify-between">
          <span className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-pirelli-red" />
            Alertas Ativos
            {criticalCount > 0 && (
              <Badge variant="outline" className="bg-red-900/30 text-red-400 border-red-900 animate-pulse">
                {criticalCount} crítico{criticalCount > 1 ? 's' : ''}
              </Badge>
            )}
          </span>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={onRefresh} 
            className="text-gray-400 hover:text-white hover:bg-gray-800 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {alerts.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-green-900/20 rounded-full flex items-center justify-center mx-auto mb-3">
                <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-gray-400 font-medium">Nenhum alerta ativo</p>
              <p className="text-gray-500 text-sm mt-1">Sistema operando normalmente</p>
            </div>
          ) : (
            <>
              {alerts.slice(0, 5).map((alert) => {
                const config = severityConfig[alert.severity ]
                const Icon = config.icon
                return (
                  <div 
                    key={alert.id} 
                    className={`p-3 bg-gray-800 rounded-lg border transition-all duration-200 hover:bg-gray-750 hover:border-gray-600 ${
                      alert.severity === "critical" ? "border-red-900/50 animate-pulse" : "border-gray-700"
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className={`p-1.5 rounded-full bg-gray-900 ${config.color}`}>
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <Badge variant="outline" className={`${config.className} text-xs`}>
                          {config.label}
                        </Badge>
                      </div>
                      <span className="text-xs text-gray-500">
                        {formatDistanceToNow(new Date(alert.created_at), {
                          addSuffix: true,
                          locale: ptBR,
                        })}
                      </span>
                    </div>
                    <h4 className="text-sm font-semibold text-white mb-1">{alert.type}</h4>
                    <p className="text-xs text-gray-400 mb-2">{alert.machine_name}</p>
                    <p className="text-xs text-gray-300 leading-relaxed">{alert.message}</p>
                  </div>
                )
              })}
              {alerts.length > 5 && (
                <Link href="/alerts">
                  <Button 
                    variant="outline" 
                    className="w-full mt-3 border-gray-700 text-gray-400 hover:text-white hover:border-gray-600 transition-colors"
                  >
                    Ver todos os {alerts.length} alertas
                  </Button>
                </Link>
              )}
            </>
          )}
        </div>
        
        {alerts.length > 0 && (
          <div className="mt-4 pt-4 border-t border-gray-800">
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="p-2 bg-gray-800 rounded-md">
                <p className="text-xs text-gray-400 mb-1">Críticos</p>
                <p className="text-lg font-bold text-red-400">{criticalCount}</p>
              </div>
              <div className="p-2 bg-gray-800 rounded-md">
                <p className="text-xs text-gray-400 mb-1">Altos</p>
                <p className="text-lg font-bold text-orange-400">{highCount}</p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
