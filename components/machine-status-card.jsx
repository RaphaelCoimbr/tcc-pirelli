import { Badge } from "./ui/badge"
import { Button } from "./ui/button"
import { Clock, Eye, HeartPulse, Zap } from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"
import Link from "next/link"
import { ElectricalStatusBadge } from "./electrical-monitor-440v"

const statusConfig = {
  online: { label: "Online", className: "bg-green-900/30 text-green-400 border-green-900" },
  offline: { label: "Offline", className: "bg-gray-900/30 text-gray-400 border-gray-700" },
  alert: { label: "Alerta", className: "bg-red-900/30 text-red-400 border-red-900" },
  maintenance: { label: "Manutenção", className: "bg-yellow-900/30 text-yellow-400 border-yellow-900" },
}

export function MachineStatusCard({ machine }) {
  const config = statusConfig[machine.status ] || statusConfig.offline
  const lastReading = machine.last_reading
    ? formatDistanceToNow(new Date(machine.last_reading), { addSuffix: true, locale: ptBR })
    : "Sem leituras"

  // Cálculo simulado do Indicador de Saúde (Health Score)
  const getHealthScore = (status) => {
    if (status === "online") return { score: 95, color: "text-green-500", bg: "bg-green-500" }
    if (status === "alert") return { score: 65, color: "text-yellow-500", bg: "bg-yellow-500" }
    if (status === "maintenance") return { score: 35, color: "text-red-500", bg: "bg-red-500" }
    return { score: 0, color: "text-gray-500", bg: "bg-gray-500" }
  }

  const health = getHealthScore(machine.status)

  return (
    <div className="flex items-center justify-between gap-4 p-4 bg-gray-800 rounded-lg hover:bg-gray-750 transition-colors border-l-4 border-l-transparent hover:border-l-pirelli-red">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 mb-2">
          <h3 className="text-white font-medium truncate">{machine.name}</h3>
          <Badge variant="outline" className={config.className}>
            {config.label}
          </Badge>
        </div>
        <div className="flex items-center gap-4 text-sm text-gray-400">
          <div className="flex items-center gap-1.5">
            <HeartPulse className={`w-4 h-4 ${health.color}`} />
            <span className="font-semibold">{health.score}% Saúde</span>
          </div>
          <span>•</span>
          <span>{machine.type}</span>
          <span>•</span>
          <span>{machine.location}</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-500 mt-2">
          <Clock className="w-4 h-4" />
          <span>{lastReading}</span>
        </div>
        {machine.voltage && machine.current && (
          <div className="mt-3">
            <ElectricalStatusBadge voltage={machine.voltage} current={machine.current} />
          </div>
        )}
      </div>
      <Link href={`/machines/${machine.id}`}>
        <Button
          variant="outline"
          size="sm"
          className="flex items-center gap-2 border-pirelli-red text-pirelli-red hover:bg-pirelli-red hover:text-white bg-transparent"
        >
          <Eye className="w-4 h-4" />
          Visualizar
        </Button>
      </Link>
    </div>
  )
}
