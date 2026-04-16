"use client"

import { Card, CardContent, CardHeader, CardTitle } from "./ui/card"
import { Badge } from "./ui/badge"
import { Button } from "./ui/button"
import { AlertTriangle, RefreshCw, XCircle, TrendingUp, Wrench, BrainCircuit } from "lucide-react"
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
  
  // Simulação de Previsões de Falhas baseadas em tendências
  const predictions = [
    {
      id: "p1",
      machine: "Extrusora EX-02",
      type: "Previsão de Falha Mecânica",
      confidence: 85,
      message: "Tendência de aumento gradual na corrente (2.5%/dia) sugere falha iminente em 48h.",
      severity: "high"
    }
  ]

  return (
    <div className="space-y-4">
      {/* Seção de Previsões de IA */}
      <Card className="bg-blue-900/20 border-blue-900/50">
        <CardHeader className="pb-2">
          <CardTitle className="text-blue-400 text-sm flex items-center gap-2">
            <BrainCircuit className="w-4 h-4" />
            Previsão de Falhas (IA)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {predictions.map(p => (
            <div key={p.id} className="bg-blue-950/40 p-3 rounded border border-blue-900/30">
              <div className="flex justify-between items-start mb-1">
                <span className="text-xs font-bold text-blue-300">{p.machine}</span>
                <Badge className="bg-blue-500 text-white text-[10px] h-4">{p.confidence}% Confiança</Badge>
              </div>
              <p className="text-[11px] text-blue-200 leading-tight">{p.message}</p>
              <Button variant="link" className="text-blue-400 text-[10px] p-0 h-auto mt-1 hover:text-blue-300">
                Agendar Preventiva
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Alertas Ativos */}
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
                {alerts.map((alert) => {
                  const config = severityConfig[alert.severity ] || severityConfig.medium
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
                      <p className="text-xs text-gray-300 leading-relaxed mb-3">{alert.message}</p>
                      
                      <Link href="/maintenance">
                        <Button size="sm" className="w-full bg-yellow-600 hover:bg-yellow-700 text-white text-xs h-8">
                          <Wrench className="w-3 h-3 mr-1" />
                          Ver na Manutenção
                        </Button>
                      </Link>
                    </div>
                  )
                })}
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
