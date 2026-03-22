"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { ProtectedRoute } from "@/components/protected-route"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { apiClient } from "@/lib/api-client"
import {
  ArrowLeft,
  Thermometer,
  Gauge,
  VibrateIcon,
  Zap,
  AlertTriangle,
  CheckCircle2,
  XCircle,
} from "lucide-react"
import Link from "next/link"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  ReferenceLine,
} from "recharts"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"

const statusConfig = {
  online: { label: "Online", className: "bg-green-900/30 text-green-400 border-green-900" },
  offline: { label: "Offline", className: "bg-gray-900/30 text-gray-400 border-gray-700" },
  alert: { label: "Alerta", className: "bg-red-900/30 text-red-400 border-red-900" },
  maintenance: { label: "Manutenção", className: "bg-yellow-900/30 text-yellow-400 border-yellow-900" },
}

const CRITICAL_LIMITS = {
  temperature: { min: 50, max: 85, optimal: { min: 60, max: 75 } },
  pressure: { min: 35, max: 60, optimal: { min: 40, max: 55 } },
  vibration: { min: 0, max: 7, optimal: { min: 0, max: 5 } },
  speed: { min: 800, max: 1800, optimal: { min: 1000, max: 1600 } },
}

const calculateHealthScore = (reading) => {
  let score = 100
  const issues = []

  // Temperatura
  if (reading.temperature > CRITICAL_LIMITS.temperature.max) {
    score -= 30
    issues.push({ severity: "critical", message: "Temperatura CRÍTICA - Risco de danos ao equipamento" })
  } else if (reading.temperature < CRITICAL_LIMITS.temperature.min) {
    score -= 30
    issues.push({ severity: "critical", message: "Temperatura muito baixa - Sistema não aquecido" })
  } else if (reading.temperature > CRITICAL_LIMITS.temperature.optimal.max) {
    score -= 15
    issues.push({ severity: "warning", message: "Temperatura elevada - Resfriamento recomendado" })
  } else if (reading.temperature < CRITICAL_LIMITS.temperature.optimal.min) {
    score -= 10
    issues.push({ severity: "warning", message: "Temperatura abaixo do ideal - Aquecimento necessário" })
  }

  // Pressão
  if (reading.pressure > CRITICAL_LIMITS.pressure.max) {
    score -= 30
    issues.push({ severity: "critical", message: "Pressão CRÍTICA - Risco de ruptura" })
  } else if (reading.pressure < CRITICAL_LIMITS.pressure.min) {
    score -= 25
    issues.push({ severity: "critical", message: "Pressão insuficiente - Funcionamento comprometido" })
  } else if (reading.pressure > CRITICAL_LIMITS.pressure.optimal.max) {
    score -= 12
    issues.push({ severity: "warning", message: "Pressão acima do ideal - Ajuste recomendado" })
  } else if (reading.pressure < CRITICAL_LIMITS.pressure.optimal.min) {
    score -= 12
    issues.push({ severity: "warning", message: "Pressão abaixo do ideal - Verificar vazamentos" })
  }

  // Vibração
  if (reading.vibration > CRITICAL_LIMITS.vibration.max) {
    score -= 35
    issues.push({ severity: "critical", message: "Vibração EXCESSIVA - Risco de falha mecânica iminente" })
  } else if (reading.vibration > CRITICAL_LIMITS.vibration.optimal.max) {
    score -= 15
    issues.push({ severity: "warning", message: "Vibração elevada - Desbalanceamento detectado" })
  }

  // Velocidade
  if (reading.speed > CRITICAL_LIMITS.speed.max) {
    score -= 25
    issues.push({ severity: "critical", message: "Velocidade CRÍTICA - Risco de sobrecarga" })
  } else if (reading.speed < CRITICAL_LIMITS.speed.min) {
    score -= 25
    issues.push({ severity: "critical", message: "Velocidade muito baixa - Sistema não operacional" })
  } else if (reading.speed > CRITICAL_LIMITS.speed.optimal.max) {
    score -= 10
    issues.push({ severity: "warning", message: "Velocidade acima do ideal - Desgaste acelerado" })
  } else if (reading.speed < CRITICAL_LIMITS.speed.optimal.min) {
    score -= 10
    issues.push({ severity: "warning", message: "Velocidade abaixo do ideal - Eficiência reduzida" })
  }

  return { score: Math.max(0, score), issues }
}

const checkOperationalStatus = (readings) => {
  if (!readings.length) return { canOperate: false, level: "unknown", label: "Sem Dados", score: 0, issues: [] }

  const latestReading = readings[readings.length - 1]
  const { score, issues } = calculateHealthScore(latestReading)

  if (score >= 90) {
    return {
      canOperate: true,
      level: "optimal",
      label: "Estado Ótimo",
      description: "Máquina operando perfeitamente",
      score,
      issues: issues.length
        ? issues
        : [{ severity: "success", message: "Todos os parâmetros dentro dos limites ideais" }],
      color: "green",
    }
  } else if (score >= 75) {
    return {
      canOperate: true,
      level: "good",
      label: "Estado Bom",
      description: "Máquina operando normalmente com pequenos desvios",
      score,
      issues,
      color: "lime",
    }
  } else if (score >= 60) {
    return {
      canOperate: true,
      level: "attention",
      label: "Requer Atenção",
      description: "Máquina operacional mas com parâmetros fora do ideal",
      score,
      issues,
      color: "yellow",
    }
  } else if (score >= 40) {
    return {
      canOperate: false,
      level: "alert",
      label: "Estado de Alerta",
      description: "Operação não recomendada - Parâmetros críticos detectados",
      score,
      issues,
      color: "orange",
    }
  } else {
    return {
      canOperate: false,
      level: "critical",
      label: "Estado Crítico",
      description: "PARADA IMEDIATA - Risco de falha catastrófica",
      score,
      issues,
      color: "red",
    }
  }
}

const getStatusColors = (level) => {
  switch (level) {
    case "optimal":
      return {
        bg: "bg-green-950/40",
        border: "border-green-500",
        badge: "bg-green-900/50 text-green-300 border-green-700",
        icon: "text-green-400",
      }
    case "good":
      return {
        bg: "bg-lime-950/40",
        border: "border-lime-500",
        badge: "bg-lime-900/50 text-lime-300 border-lime-700",
        icon: "text-lime-400",
      }
    case "attention":
      return {
        bg: "bg-yellow-950/40",
        border: "border-yellow-500",
        badge: "bg-yellow-900/50 text-yellow-300 border-yellow-700",
        icon: "text-yellow-400",
      }
    case "alert":
      return {
        bg: "bg-orange-950/40",
        border: "border-orange-500",
        badge: "bg-orange-900/50 text-orange-300 border-orange-700",
        icon: "text-orange-400",
      }
    case "critical":
      return {
        bg: "bg-red-950/40",
        border: "border-red-500",
        badge: "bg-red-900/50 text-red-300 border-red-700",
        icon: "text-red-400",
      }
    default:
      return {
        bg: "bg-gray-950/40",
        border: "border-gray-500",
        badge: "bg-gray-900/50 text-gray-300 border-gray-700",
        icon: "text-gray-400",
      }
  }
}

export default function MachineDetailPage() {
  const params = useParams()
  const machineId = Number(params.id)
  const [machine, setMachine] = useState(null)
  const [readings, setReadings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadMachineData()
    const interval = setInterval(loadMachineData, 10000) // Atualizar a cada 10s
    return () => clearInterval(interval)
  }, [machineId])

  const loadMachineData = async () => {
    try {
      const [machineData, readingsData] = await Promise.all([
        apiClient.getMachine(machineId),
        apiClient.getMachineReadings(machineId, 20),
      ])
      setMachine(machineData)
      setReadings(readingsData.reverse())
    } catch (error) {
      console.error("Failed to load machine data:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <ProtectedRoute>
        <DashboardLayout>
          <div className="text-white">Carregando...</div>
        </DashboardLayout>
      </ProtectedRoute>
    )
  }

  if (!machine) {
    return (
      <ProtectedRoute>
        <DashboardLayout>
          <div className="text-white">Máquina não encontrada</div>
        </DashboardLayout>
      </ProtectedRoute>
    )
  }

  const chartData = readings.map((reading) => ({
    time: format(new Date(reading.timestamp), "HH:mm", { locale: ptBR }),
    temperature: reading.temperature,
    pressure: reading.pressure,
    vibration: reading.vibration,
    speed: reading.speed / 10, // Escalar para melhor visualização
  }))

  const operationalStatus = checkOperationalStatus(readings)
  const statusColors = getStatusColors(operationalStatus.level)

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="space-y-6">
          {/* Header */}
          <div>
            <Link href="/machines">
              <Button variant="ghost" className="text-gray-400 hover:text-white mb-4">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar
              </Button>
            </Link>
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-3xl font-bold text-white mb-2">{machine.name}</h1>
                <p className="text-gray-400">
                  {machine.type} • {machine.location}
                </p>
              </div>
              <Badge variant="outline" className={(statusConfig[machine.status] || statusConfig.default).className}>
                {(statusConfig[machine.status] || statusConfig.default).label}
              </Badge>
            </div>
          </div>

          <Card className={`border-2 ${statusColors.bg} ${statusColors.border}`}>
            <CardContent className="pt-6">
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-start gap-4">
                  <div className="mt-1">
                    {operationalStatus.level === "critical" || operationalStatus.level === "alert" ? (
                      <XCircle className={`w-10 h-10 ${statusColors.icon}`} />
                    ) : operationalStatus.level === "attention" ? (
                      <AlertTriangle className={`w-10 h-10 ${statusColors.icon}`} />
                    ) : (
                      <CheckCircle2 className={`w-10 h-10 ${statusColors.icon}`} />
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-white mb-1">{operationalStatus.label}</h3>
                    <p className="text-sm text-gray-300 mb-3">{operationalStatus.description}</p>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-400">Índice de Saúde:</span>
                      <div className="flex-1 max-w-xs bg-gray-800 rounded-full h-3 overflow-hidden">
                        <div
                          className={`h-full transition-all duration-500 ${
                            operationalStatus.score >= 90
                              ? "bg-green-500"
                              : operationalStatus.score >= 75
                                ? "bg-lime-500"
                                : operationalStatus.score >= 60
                                  ? "bg-yellow-500"
                                  : operationalStatus.score >= 40
                                    ? "bg-orange-500"
                                    : "bg-red-500"
                          }`}
                          style={{ width: `${operationalStatus.score}%` }}
                        />
                      </div>
                      <span className="text-lg font-bold text-white min-w-[3rem]">{operationalStatus.score}%</span>
                    </div>
                  </div>
                </div>
                <Badge variant="outline" className={`${statusColors.badge} text-base px-4 py-2 font-bold`}>
                  {operationalStatus.level === "critical"
                    ? "CRÍTICO"
                    : operationalStatus.level === "alert"
                      ? "ALERTA"
                      : operationalStatus.level === "attention"
                        ? "ATENÇÃO"
                        : operationalStatus.level === "good"
                          ? "BOM"
                          : "ÓTIMO"}
                </Badge>
              </div>

              <div className="space-y-3 pt-4 border-t border-gray-700">
                <p className="text-sm font-semibold text-gray-200 flex items-center gap-2">
                  Diagnóstico Detalhado:
                  {operationalStatus.canOperate ? (
                    <span className="text-xs text-green-400">✓ Pode operar</span>
                  ) : (
                    <span className="text-xs text-red-400">✗ Parada recomendada</span>
                  )}
                </p>
                <ul className="space-y-2">
                  {operationalStatus.issues.map((issue, index) => (
                    <li key={index} className="flex items-start gap-3 text-sm">
                      <span
                        className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                          issue.severity === "critical"
                            ? "bg-red-500"
                            : issue.severity === "warning"
                              ? "bg-yellow-500"
                              : "bg-green-500"
                        }`}
                      />
                      <span
                        className={
                          issue.severity === "critical"
                            ? "text-red-300 font-medium"
                            : issue.severity === "warning"
                              ? "text-yellow-300"
                              : "text-green-300"
                        }
                      >
                        {issue.message}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Current Readings */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-2">
                  <Thermometer className="w-5 h-5 text-orange-500" />
                  <span className="text-sm text-gray-400">Temperatura</span>
                </div>
                <p className="text-3xl font-bold text-white">
                  {readings.length ? readings[readings.length - 1].temperature.toFixed(1) : "--"}°C
                </p>
              </CardContent>
            </Card>
            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-2">
                  <Gauge className="w-5 h-5 text-blue-500" />
                  <span className="text-sm text-gray-400">Pressão</span>
                </div>
                <p className="text-3xl font-bold text-white">
                  {readings.length ? readings[readings.length - 1].pressure.toFixed(1) : "--"} PSI
                </p>
              </CardContent>
            </Card>
            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-2">
                  <VibrateIcon className="w-5 h-5 text-purple-500" />
                  <span className="text-sm text-gray-400">Vibração</span>
                </div>
                <p className="text-3xl font-bold text-white">
                  {readings.length ? readings[readings.length - 1].vibration.toFixed(1) : "--"} mm/s
                </p>
              </CardContent>
            </Card>
            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-2">
                  <Zap className="w-5 h-5 text-yellow-500" />
                  <span className="text-sm text-gray-400">Velocidade</span>
                </div>
                <p className="text-3xl font-bold text-white">
                  {readings.length ? readings[readings.length - 1].speed.toFixed(0) : "--"} RPM
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader>
                <CardTitle className="text-white">Temperatura & Pressão</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="time" stroke="#9CA3AF" />
                    <YAxis stroke="#9CA3AF" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1F2937",
                        border: "1px solid #374151",
                        borderRadius: "0.5rem",
                      }}
                    />
                    <Legend />
                    <ReferenceLine
                      y={CRITICAL_LIMITS.temperature.max}
                      stroke="#EF4444"
                      strokeDasharray="3 3"
                      label={{ value: "Temp Máx", fill: "#EF4444", fontSize: 10 }}
                    />
                    <ReferenceLine
                      y={CRITICAL_LIMITS.pressure.max}
                      stroke="#3B82F6"
                      strokeDasharray="3 3"
                      label={{ value: "Press Máx", fill: "#3B82F6", fontSize: 10 }}
                    />
                    <Line
                      type="monotone"
                      dataKey="temperature"
                      stroke="#F97316"
                      name="Temperatura (°C)"
                      strokeWidth={2}
                    />
                    <Line type="monotone" dataKey="pressure" stroke="#3B82F6" name="Pressão (PSI)" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="bg-gray-900 border-gray-800">
              <CardHeader>
                <CardTitle className="text-white">Vibração & Velocidade</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="time" stroke="#9CA3AF" />
                    <YAxis stroke="#9CA3AF" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#1F2937",
                        border: "1px solid #374151",
                        borderRadius: "0.5rem",
                      }}
                    />
                    <Legend />
                    <ReferenceLine
                      y={CRITICAL_LIMITS.vibration.max}
                      stroke="#A855F7"
                      strokeDasharray="3 3"
                      label={{ value: "Vib Máx", fill: "#A855F7", fontSize: 10 }}
                    />
                    <ReferenceLine
                      y={CRITICAL_LIMITS.speed.max / 10}
                      stroke="#EAB308"
                      strokeDasharray="3 3"
                      label={{ value: "Vel Máx", fill: "#EAB308", fontSize: 10 }}
                    />
                    <Line type="monotone" dataKey="vibration" stroke="#A855F7" name="Vibração (mm/s)" strokeWidth={2} />
                    <Line type="monotone" dataKey="speed" stroke="#EAB308" name="Velocidade (RPM/10)" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
