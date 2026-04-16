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
  Activity,
  Cpu
} from "lucide-react"
import { ElectricalMonitor440V } from "@/components/electrical-monitor-440v"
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
import { toast } from "sonner"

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
  voltage: { min: 200, max: 240, optimal: { min: 210, max: 230 } },
  current: { min: 0, max: 30, optimal: { min: 10, max: 25 } },
}

const calculateHealthScore = (reading) => {
  let score = 100
  const issues = []

  // Temperatura
  if (reading.temperature > CRITICAL_LIMITS.temperature.max) {
    score -= 20
    issues.push({ severity: "critical", message: "Temperatura CRÍTICA - Risco de danos" })
  }

  // Vibração
  if (reading.vibration > CRITICAL_LIMITS.vibration.max) {
    score -= 25
    issues.push({ severity: "critical", message: "Vibração EXCESSIVA - Risco mecânico" })
  }

  // Tensão (Elétrico)
  if (reading.voltage < CRITICAL_LIMITS.voltage.min) {
    score -= 25
    issues.push({ severity: "critical", message: "Queda de Tensão Detectada" })
  }

  // Corrente (Elétrico)
  if (reading.current > CRITICAL_LIMITS.current.max) {
    score -= 20
    issues.push({ severity: "warning", message: "Sobrecorrente - Esforço excessivo" })
  }

  return { score: Math.max(0, score), issues }
}

const checkOperationalStatus = (readings) => {
  if (!readings.length) return { canOperate: false, level: "unknown", label: "Sem Dados", score: 0, issues: [] }

  const latestReading = readings[readings.length - 1]
  const { score, issues } = calculateHealthScore(latestReading)

  if (score >= 90) {
    return { canOperate: true, level: "optimal", label: "Estado Ótimo", score, issues: issues.length ? issues : [{ severity: "success", message: "Parâmetros ideais" }], color: "green" }
  } else if (score >= 70) {
    return { canOperate: true, level: "good", label: "Estado Bom", score, issues, color: "lime" }
  } else if (score >= 40) {
    return { canOperate: true, level: "attention", label: "Atenção", score, issues, color: "yellow" }
  } else {
    return { canOperate: false, level: "critical", label: "Crítico", score, issues, color: "red" }
  }
}

const getStatusColors = (level) => {
  const configs = {
    optimal: { bg: "bg-green-950/40", border: "border-green-500", icon: "text-green-400" },
    good: { bg: "bg-lime-950/40", border: "border-lime-500", icon: "text-lime-400" },
    attention: { bg: "bg-yellow-950/40", border: "border-yellow-500", icon: "text-yellow-400" },
    critical: { bg: "bg-red-950/40", border: "border-red-500", icon: "text-red-400" }
  }
  return configs[level] || configs.optimal
}

export default function MachineDetailPage() {
  const params = useParams()
  const machineId = Number(params.id)
  const [machine, setMachine] = useState(null)
  const [readings, setReadings] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadMachineData()
    const interval = setInterval(loadMachineData, 5000) // Atualizar a cada 5s para tempo real
    return () => clearInterval(interval)
  }, [machineId])

  const loadMachineData = async () => {
    try {
      const [machineData, readingsData] = await Promise.all([
        apiClient.getMachine(machineId),
        apiClient.getMachineReadings(machineId, 30),
      ])
      setMachine(machineData)
      const sortedReadings = readingsData.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
      setReadings(sortedReadings)
      
      // Simular diagnóstico automático se houver anomalia
      const latest = sortedReadings[sortedReadings.length - 1]
      if (latest && (latest.voltage < 200 || latest.current > 25 || latest.vibration > 6)) {
        await apiClient.request("/alerts", {
          method: "POST",
          body: JSON.stringify({ machine_id: machineId, readings: latest })
        }).catch(() => {})
      }
    } catch (error) {
      console.error("Failed to load machine data:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) return <ProtectedRoute><DashboardLayout><div className="text-white">Carregando...</div></DashboardLayout></ProtectedRoute>
  if (!machine) return <ProtectedRoute><DashboardLayout><div className="text-white">Máquina não encontrada</div></DashboardLayout></ProtectedRoute>

  const chartData = readings.map((r) => ({
    time: format(new Date(r.timestamp), "HH:mm:ss", { locale: ptBR }),
    temperature: r.temperature,
    pressure: r.pressure,
    vibration: r.vibration,
    voltage: r.voltage,
    current: r.current,
    power: r.power
  }))

  const operationalStatus = checkOperationalStatus(readings)
  const statusColors = getStatusColors(operationalStatus.level)
  const latest = readings[readings.length - 1] || {}

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/machines">
                <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white"><ArrowLeft className="w-5 h-5" /></Button>
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-white">{machine.name}</h1>
                <p className="text-gray-400">{machine.type} • {machine.location}</p>
              </div>
            </div>
            <Badge variant="outline" className={(statusConfig[machine.status] || statusConfig.online).className + " text-sm px-4 py-1"}>
              {(statusConfig[machine.status] || statusConfig.online).label}
            </Badge>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className={`lg:col-span-2 border-2 ${statusColors.bg} ${statusColors.border}`}>
              <CardContent className="pt-6">
                <div className="flex items-center gap-4 mb-6">
                  {operationalStatus.level === "critical" ? <XCircle className="w-12 h-12 text-red-500" /> : <CheckCircle2 className="w-12 h-12 text-green-500" />}
                  <div>
                    <h3 className="text-2xl font-bold text-white">Status: {operationalStatus.label}</h3>
                    <p className="text-gray-300">Saúde Geral do Equipamento: <strong>{operationalStatus.score}%</strong></p>
                  </div>
                </div>
                <div className="space-y-2">
                  {operationalStatus.issues.map((issue, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm text-gray-200">
                      <div className={`w-2 h-2 rounded-full ${issue.severity === 'critical' ? 'bg-red-500' : 'bg-yellow-500'}`} />
                      {issue.message}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-900 border-gray-800">
              <CardHeader><CardTitle className="text-white text-sm flex items-center gap-2"><Cpu className="w-4 h-4" /> Monitoramento IoT</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Tensão</span>
                  <span className="text-xl font-bold text-yellow-500">{latest.voltage}V</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Corrente</span>
                  <span className="text-xl font-bold text-blue-500">{latest.current}A</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-400">Consumo</span>
                  <span className="text-xl font-bold text-green-500">{latest.power}kW</span>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-6">
            <ElectricalMonitor440V 
              voltage={latest.voltage} 
              current={latest.current}
              temperature={latest.temperature}
              vibration={latest.vibration}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader><CardTitle className="text-white">Histórico Elétrico (V / A)</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="time" stroke="#9CA3AF" fontSize={10} />
                    <YAxis stroke="#9CA3AF" fontSize={10} />
                    <Tooltip contentStyle={{ backgroundColor: "#1F2937", border: "1px solid #374151" }} />
                    <Legend />
                    <Line type="monotone" dataKey="voltage" stroke="#EAB308" name="Tensão (V)" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="current" stroke="#3B82F6" name="Corrente (A)" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="bg-gray-900 border-gray-800">
              <CardHeader><CardTitle className="text-white">Monitoramento Mecânico (Vib / Temp)</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                    <XAxis dataKey="time" stroke="#9CA3AF" fontSize={10} />
                    <YAxis stroke="#9CA3AF" fontSize={10} />
                    <Tooltip contentStyle={{ backgroundColor: "#1F2937", border: "1px solid #374151" }} />
                    <Legend />
                    <Line type="monotone" dataKey="vibration" stroke="#A855F7" name="Vibração (mm/s)" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="temperature" stroke="#F97316" name="Temp (°C)" strokeWidth={2} dot={false} />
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
