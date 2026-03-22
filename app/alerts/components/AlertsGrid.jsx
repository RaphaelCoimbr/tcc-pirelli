"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { AlertTriangle, CheckCircle, Clock, XCircle } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"

const severityConfig = {
  critical: {
    label: "Crítico",
    className: "bg-red-900/30 text-red-400 border-red-900",
    icon: XCircle,
    color: "text-red-400",
    bgColor: "bg-red-900/10",
  },
  high: {
    label: "Alto",
    className: "bg-orange-900/30 text-orange-400 border-orange-900",
    icon: AlertTriangle,
    color: "text-orange-400",
    bgColor: "bg-orange-900/10",
  },
  medium: {
    label: "Médio",
    className: "bg-yellow-900/30 text-yellow-400 border-yellow-900",
    icon: AlertTriangle,
    color: "text-yellow-400",
    bgColor: "bg-yellow-900/10",
  },
  low: {
    label: "Baixo",
    className: "bg-blue-900/30 text-blue-400 border-blue-900",
    icon: AlertTriangle,
    color: "text-blue-400",
    bgColor: "bg-blue-900/10",
  },
}

const statusConfig = {
  active: {
    label: "Ativo",
    className: "bg-red-900/30 text-red-400 border-red-900",
    icon: XCircle,
  },
  acknowledged: {
    label: "Reconhecido",
    className: "bg-yellow-900/30 text-yellow-400 border-yellow-900",
    icon: Clock,
  },
  resolved: {
    label: "Resolvido",
    className: "bg-green-900/30 text-green-400 border-green-900",
    icon: CheckCircle,
  },
}

export function AlertsGrid({ alerts, onAcknowledge, onResolve }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {alerts.map((alert) => {
        const severityConf = severityConfig[alert.severity]
        const statusConf = statusConfig[alert.status]
        const SeverityIcon = severityConf.icon
        const StatusIcon = statusConf.icon

        return (
          <div
            key={alert.id}
            className={`p-5 bg-gray-800 rounded-lg border transition-all duration-200 hover:shadow-lg hover:scale-[1.02] ${
              alert.status === "active" && alert.severity === "critical"
                ? "border-red-900 animate-pulse"
                : "border-gray-700 hover:border-gray-600"
            } ${severityConf.bgColor}`}
          >
            {/* Header */}
            <div className="flex items-start justify-between mb-3">
              <div className={`p-2 rounded-full bg-gray-900 ${severityConf.color}`}>
                <SeverityIcon className="w-5 h-5" />
              </div>
              <Badge variant="outline" className={severityConf.className}>
                {severityConf.label}
              </Badge>
            </div>

            {/* Content */}
            <div className="space-y-3">
              <div>
                <h3 className="text-white font-semibold text-lg mb-1">{alert.type}</h3>
                <p className="text-sm text-gray-400">{alert.machine_name}</p>
              </div>

              <p className="text-gray-300 text-sm leading-relaxed line-clamp-2">{alert.message}</p>

              {alert.value !== undefined && alert.threshold !== undefined && (
                <div className="flex items-center justify-between text-xs p-2 bg-gray-900 rounded">
                  <div>
                    <span className="text-gray-500">Valor: </span>
                    <strong className="text-white">{alert.value}</strong>
                  </div>
                  <div>
                    <span className="text-gray-500">Limite: </span>
                    <strong className="text-white">{alert.threshold}</strong>
                  </div>
                </div>
              )}

              {/* Status Badge */}
              <Badge variant="outline" className={statusConf.className}>
                <StatusIcon className="w-3 h-3 mr-1" />
                {statusConf.label}
              </Badge>

              {/* Footer */}
              <div className="pt-3 border-t border-gray-700 space-y-2">
                <span className="text-xs text-gray-500 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {formatDistanceToNow(new Date(alert.created_at), {
                    addSuffix: true,
                    locale: ptBR,
                  })}
                </span>

                <div className="flex items-center gap-2">
                  {alert.status === "active" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onAcknowledge(alert.id)}
                      className="flex-1 border-yellow-900 text-yellow-400 hover:bg-yellow-900/20 transition-colors text-xs"
                    >
                      <Clock className="w-3 h-3 mr-1" />
                      Reconhecer
                    </Button>
                  )}
                  {alert.status !== "resolved" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => onResolve(alert.id)}
                      className="flex-1 border-green-900 text-green-400 hover:bg-green-900/20 transition-colors text-xs"
                    >
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Resolver
                    </Button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
