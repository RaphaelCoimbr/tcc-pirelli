"use client"

import { useEffect, useState } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { apiClient } from "@/lib/api-client"
import { Activity, AlertTriangle, CheckCircle2, XCircle, Wrench, TrendingUp } from "lucide-react"
import { StatsCard } from "@/components/stats-card"
import { MachineStatusCard } from "@/components/machine-status-card"
import { AlertsWidget } from "@/components/alerts-widget"

export default function DashboardPage() {
  const [stats, setStats] = useState(null)
  const [machines, setMachines] = useState([])
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboardData()
    const interval = setInterval(loadDashboardData, 30000) // Atualizar a cada 30s
    return () => clearInterval(interval)
  }, [])

  const loadDashboardData = async () => {
    try {
      const [statsData, machinesData, alertsData] = await Promise.all([
        apiClient.getDashboardStats(),
        apiClient.getMachines(),
        apiClient.getAlerts("active"),
      ])
      setStats(statsData)
      setMachines(machinesData)
      setAlerts(alertsData)
    } catch (error) {
      console.error("Failed to load dashboard data:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <ProtectedRoute>
        <DashboardLayout>
          <div className="flex items-center justify-center h-full">
            <div className="text-white">Carregando dashboard...</div>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    )
  }

  const operationalRate = stats ? Math.round((stats.online_machines / stats.total_machines) * 100) : 0

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
            <p className="text-gray-400">Visão geral do sistema de monitoramento</p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard
              title="Total de Máquinas"
              value={stats?.total_machines || 0}
              icon={<Activity className="w-5 h-5" />}
              trend={`${operationalRate}% operacional`}
              trendUp={operationalRate >= 80}
            />
            <StatsCard
              title="Online"
              value={stats?.online_machines || 0}
              icon={<CheckCircle2 className="w-5 h-5" />}
              className="border-green-900/50"
              iconClassName="text-green-500"
            />
            <StatsCard
              title="Em Alerta"
              value={stats?.alert_machines || 0}
              icon={<AlertTriangle className="w-5 h-5" />}
              className="border-pirelli-red/50"
              iconClassName="text-pirelli-red"
            />
            <StatsCard
              title="Alertas Ativos"
              value={stats?.active_alerts || 0}
              icon={<TrendingUp className="w-5 h-5" />}
              badge={stats && stats.critical_alerts > 0 ? `${stats.critical_alerts} críticos` : undefined}
            />
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Machines Status */}
            <div className="lg:col-span-2">
              <Card className="bg-gray-900 border-gray-800">
                <CardHeader>
                  <CardTitle className="text-white flex items-center justify-between">
                    <span>Status das Máquinas</span>
                    <Badge variant="outline" className="text-gray-400 border-gray-700">
                      {machines.length} máquinas
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {machines.slice(0, 6).map((machine) => (
                      <MachineStatusCard key={machine.id} machine={machine} />
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Alerts Widget */}
            <div className="lg:col-span-1">
              <AlertsWidget alerts={alerts} onRefresh={loadDashboardData} />
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-400 mb-1">Offline</p>
                    <p className="text-2xl font-bold text-white">{stats?.offline_machines || 0}</p>
                  </div>
                  <XCircle className="w-8 h-8 text-gray-600" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-400 mb-1">Manutenção</p>
                    <p className="text-2xl font-bold text-white">{stats?.maintenance_machines || 0}</p>
                  </div>
                  <Wrench className="w-8 h-8 text-yellow-600" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-400 mb-1">Taxa Operacional</p>
                    <p className="text-2xl font-bold text-white">{operationalRate}%</p>
                  </div>
                  <TrendingUp className={`w-8 h-8 ${operationalRate >= 80 ? "text-green-500" : "text-yellow-600"}`} />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
