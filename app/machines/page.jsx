"use client"

import { useEffect, useState, useMemo } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { apiClient } from "@/lib/api-client"
import { Activity, Plus, Search, Eye, Loader2, AlertTriangle, CheckCircle2, XCircle, Wrench, TrendingUp, Zap } from "lucide-react"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"
import { AddMachineModal } from "@/components/add-machine-modal"
import { StatsCard } from "@/components/stats-card"
import { MachineStatusCard } from "@/components/machine-status-card"
import { AlertsWidget } from "@/components/alerts-widget"

const statusConfig = {
  online: { label: "Online", className: "bg-green-900/30 text-green-400 border-green-900" },
  offline: { label: "Offline", className: "bg-gray-900/30 text-gray-400 border-gray-700" },
  alert: { label: "Alerta", className: "bg-red-900/30 text-red-400 border-red-900" },
  maintenance: { label: "Manutenção", className: "bg-yellow-900/30 text-yellow-400 border-yellow-900" },
}

export default function MachinesPage() {
  const [machines, setMachines] = useState([])
  const [searchQuery, setSearchQuery] = useState("")
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [stats, setStats] = useState(null)
  const [alerts, setAlerts] = useState([])
  const [maintenanceCount, setMaintenanceCount] = useState(0)

  useEffect(() => {
    loadAllData()
    // Atualizar a cada 15 segundos para sincronização em tempo real
    const interval = setInterval(loadAllData, 15000)
    return () => clearInterval(interval)
  }, [])

  const loadAllData = async () => {
    try {
      const [statsData, machinesData, alertsData, maintenanceData] = await Promise.all([
        apiClient.getDashboardStats(),
        apiClient.getMachines(),
        apiClient.getAlerts("active"),
        apiClient.getMaintenanceTickets(),
      ])
      setStats(statsData)
      setMachines(machinesData)
      setAlerts(alertsData)
      setMaintenanceCount(maintenanceData.length)
    } catch (error) {
      console.error("Failed to load data:", error)
    } finally {
      setLoading(false)
    }
  }

  const filteredMachines = useMemo(() => {
    if (!searchQuery) return machines
    const query = searchQuery.toLowerCase().trim()
    return machines.filter(
      (machine) =>
        (machine.name && machine.name.toLowerCase().includes(query)) ||
        (machine.type && machine.type.toLowerCase().includes(query)) ||
        (machine.location && machine.location.toLowerCase().includes(query)) ||
        (machine.serial_number && machine.serial_number.toLowerCase().includes(query))
    )
  }, [searchQuery, machines])

  const operationalRate = stats ? Math.round((stats.online_machines / stats.total_machines) * 100) : 0

  if (loading) {
    return (
      <ProtectedRoute>
        <DashboardLayout>
          <div className="flex items-center justify-center h-full">
            <div className="text-white">Carregando dados...</div>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Máquinas</h1>
              <p className="text-gray-400">Monitoramento e gerenciamento de equipamentos industriais</p>
            </div>
            <Button 
              onClick={() => setIsModalOpen(true)}
              className="bg-red-600 hover:bg-red-700 text-white font-bold"
            >
              <Plus className="w-4 h-4 mr-2" />
              Adicionar Máquina
            </Button>
          </div>

          {/* Stats Grid - Dashboard Integration */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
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
              className="border-red-900/50"
              iconClassName="text-red-600"
            />
            <StatsCard
              title="Manutenção Elétrica"
              value={stats?.maintenance_electrical || 0}
              icon={<Zap className="w-5 h-5" />}
              className="border-yellow-900/50"
              iconClassName="text-yellow-500"
              badge={stats?.maintenance_electrical > 0 ? `${stats.maintenance_electrical} ativos` : undefined}
            />
            <StatsCard
              title="Manutenção Mecânica"
              value={stats?.maintenance_mechanical || 0}
              icon={<Wrench className="w-5 h-5" />}
              className="border-blue-900/50"
              iconClassName="text-blue-500"
              badge={stats?.maintenance_mechanical > 0 ? `${stats.maintenance_mechanical} ativos` : undefined}
            />
          </div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Quick Stats */}
            <div className="lg:col-span-2 space-y-6">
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
                        <p className="text-sm text-gray-400 mb-1">Alertas Ativos</p>
                        <p className="text-2xl font-bold text-white">{stats?.active_alerts || 0}</p>
                      </div>
                      <TrendingUp className="w-8 h-8 text-red-600" />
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

              {/* Search */}
              <Card className="bg-gray-900 border-gray-800">
                <CardContent className="pt-6">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      placeholder="Buscar por nome, tipo ou localização..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10 bg-gray-800 border-gray-700 text-white"
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Machines Table */}
              <Card className="bg-gray-900 border-gray-800">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Activity className="w-5 h-5" />
                    Lista de Máquinas {searchQuery && `(${filteredMachines.length} encontradas)`}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {filteredMachines.length === 0 ? (
                    <p className="text-center text-gray-400 py-8">
                      {searchQuery ? "Nenhuma máquina encontrada para esta busca." : "Nenhuma máquina cadastrada."}
                    </p>
                  ) : (
                    <div className="overflow-x-auto max-h-[600px] overflow-y-auto">
                      <table className="w-full">
                        <thead className="sticky top-0 bg-gray-900 z-10">
                          <tr className="border-b border-gray-800">
                            <th className="text-left text-sm font-medium text-gray-400 pb-3">Máquina</th>
                            <th className="text-left text-sm font-medium text-gray-400 pb-3">Tipo</th>
                            <th className="text-left text-sm font-medium text-gray-400 pb-3">Localização</th>
                            <th className="text-left text-sm font-medium text-gray-400 pb-3">Status</th>
                            <th className="text-right text-sm font-medium text-gray-400 pb-3">Ações</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800">
                          {filteredMachines.map((machine) => (
                            <tr key={machine.id} className="hover:bg-gray-800/50 transition-colors">
                              <td className="py-4">
                                <div className="font-medium text-white">{machine.name}</div>
                                <div className="text-xs text-gray-500">{machine.serial_number}</div>
                              </td>
                              <td className="py-4 text-sm text-gray-300">{machine.type}</td>
                              <td className="py-4 text-sm text-gray-300">{machine.location}</td>
                              <td className="py-4">
                                <Badge variant="outline" className={(statusConfig[machine.status] || statusConfig.online).className}>
                                  {(statusConfig[machine.status] || statusConfig.online).label}
                                </Badge>
                              </td>
                              <td className="py-4 text-right">
                                <Link href={`/machines/${machine.id}`}>
                                  <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white">
                                    <Eye className="w-4 h-4 mr-2" />
                                    Detalhes
                                  </Button>
                                </Link>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Alerts Widget */}
            <div className="lg:col-span-1">
              <AlertsWidget alerts={alerts} onRefresh={loadAllData} />
            </div>
          </div>
        </div>

        <AddMachineModal 
          isOpen={isModalOpen} 
          onOpenChange={setIsModalOpen} 
          onMachineAdded={loadAllData} 
        />
      </DashboardLayout>
    </ProtectedRoute>
  )
}
