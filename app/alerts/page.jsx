"use client"

import { useEffect, useState, useMemo } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { apiClient } from "@/lib/api-client"
import {
  AlertTriangle,
  CheckCircle,
  Clock,
  XCircle,
  Bell,
  BellOff,
  LayoutGrid,
  LayoutList,
  BarChart3,
  Download,
} from "lucide-react"
import { formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"
import { toast } from "sonner"
import {
  startOfDay,
  endOfDay,
  subDays,
  isWithinInterval,
  isToday,
  isYesterday,
} from "date-fns"

// Componentes
import { AlertsFilters } from "./components/AlertsFilters"
import { AlertsGrid } from "./components/AlertsGrid"
import { AlertsTimeline, AlertsBySeverity, AlertsByMachine, AlertsHeatmap } from "./components/AlertsCharts"
import { AlertMetrics } from "./components/AlertMetrics"
import { AlertExport } from "./components/AlertExport"
import { RecurringAlerts } from "./components/RecurringAlerts"

// Utilitários
import {
  calculateAlertStats,
  calculateMTTR,
  calculateResponseTime,
  getAlertsByMachine,
  getAlertTimeline,
  getAlertHeatmap,
  getRecurringAlerts,
  calculateResolutionRate,
  getAlertTrends,
  getPriorityScore,
} from "./utils/alertsAnalytics"

const severityConfig = {
  critical: {
    label: "Crítico",
    className: "bg-red-900/30 text-red-400 border-red-900",
    icon: XCircle,
    color: "text-red-400",
  },
  high: {
    label: "Alto",
    className: "bg-orange-900/30 text-orange-400 border-orange-900",
    icon: AlertTriangle,
    color: "text-orange-400",
  },
  medium: {
    label: "Médio",
    className: "bg-yellow-900/30 text-yellow-400 border-yellow-900",
    icon: AlertTriangle,
    color: "text-yellow-400",
  },
  low: {
    label: "Baixo",
    className: "bg-blue-900/30 text-blue-400 border-blue-900",
    icon: AlertTriangle,
    color: "text-blue-400",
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

export default function AlertsPage() {
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [notificationsEnabled, setNotificationsEnabled] = useState(true)
  const [previousAlertCount, setPreviousAlertCount] = useState(0)
  const [viewMode, setViewMode] = useState("list") // list, grid

  // Filtros
  const [searchTerm, setSearchTerm] = useState("")
  const [severityFilter, setSeverityFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [machineFilter, setMachineFilter] = useState("all")
  const [dateRangeFilter, setDateRangeFilter] = useState("all")
  const [sortBy, setSortBy] = useState("date-desc")

  useEffect(() => {
    loadAlerts()
    const interval = setInterval(loadAlerts, 30000)
    return () => clearInterval(interval)
  }, [])

  const loadAlerts = async () => {
    try {
      const data = await apiClient.getAlerts()

      const activeAlerts = data.filter((a) => a.status === "active")
      const criticalAlerts = activeAlerts.filter((a) => a.severity === "critical")

      if (notificationsEnabled && criticalAlerts.length > 0 && previousAlertCount === 0) {
        playAlertSound()
        showNotification("Alerta Crítico Ativo!", "Verifique o sistema imediatamente")
      }

      setPreviousAlertCount(criticalAlerts.length)
      setAlerts(data)
    } catch (error) {
      console.error("Failed to load alerts:", error)
      toast.error("Erro ao carregar alertas")
    } finally {
      setLoading(false)
    }
  }

  const playAlertSound = () => {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)()
    const oscillator = audioContext.createOscillator()
    const gainNode = audioContext.createGain()

    oscillator.connect(gainNode)
    gainNode.connect(audioContext.destination)

    oscillator.frequency.value = 800
    oscillator.type = "sine"

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5)

    oscillator.start(audioContext.currentTime)
    oscillator.stop(audioContext.currentTime + 0.5)
  }

  const showNotification = (title, body) => {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(title, { body, icon: "/icon.svg" })
    }
  }

  const requestNotificationPermission = async () => {
    if ("Notification" in window && Notification.permission === "default") {
      await Notification.requestPermission()
    }
  }

  useEffect(() => {
    requestNotificationPermission()
  }, [])

  const handleAcknowledge = async (alertId) => {
    try {
      await apiClient.updateAlert(alertId, "acknowledged")
      await loadAlerts()
      toast.success("Alerta reconhecido com sucesso")
    } catch (error) {
      console.error("Failed to acknowledge alert:", error)
      toast.error("Erro ao reconhecer alerta")
    }
  }

  const handleResolve = async (alertId) => {
    try {
      await apiClient.updateAlert(alertId, "resolved")
      await loadAlerts()
      toast.success("Alerta resolvido com sucesso")
    } catch (error) {
      console.error("Failed to resolve alert:", error)
      toast.error("Erro ao resolver alerta")
    }
  }

  // Filtros e ordenação
  const filteredAndSortedAlerts = useMemo(() => {
    let filtered = [...alerts]

    // Busca por texto
    if (searchTerm) {
      const search = searchTerm.toLowerCase()
      filtered = filtered.filter(
        (alert) =>
          alert.type.toLowerCase().includes(search) ||
          alert.machine_name.toLowerCase().includes(search) ||
          alert.message.toLowerCase().includes(search),
      )
    }

    // Filtro por severidade
    if (severityFilter !== "all") {
      filtered = filtered.filter((alert) => alert.severity === severityFilter)
    }

    // Filtro por status
    if (statusFilter !== "all") {
      filtered = filtered.filter((alert) => alert.status === statusFilter)
    }

    // Filtro por máquina
    if (machineFilter !== "all") {
      filtered = filtered.filter((alert) => alert.machine_name === machineFilter)
    }

    // Filtro por data
    if (dateRangeFilter !== "all") {
      const now = new Date()
      filtered = filtered.filter((alert) => {
        const alertDate = new Date(alert.created_at)
        switch (dateRangeFilter) {
          case "today":
            return isToday(alertDate)
          case "yesterday":
            return isYesterday(alertDate)
          case "week":
            return isWithinInterval(alertDate, {
              start: startOfDay(subDays(now, 7)),
              end: endOfDay(now),
            })
          case "month":
            return isWithinInterval(alertDate, {
              start: startOfDay(subDays(now, 30)),
              end: endOfDay(now),
            })
          default:
            return true
        }
      })
    }

    // Ordenação
    const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 }
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "date-desc":
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        case "date-asc":
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
        case "severity-desc":
          return severityOrder[b.severity] - severityOrder[a.severity]
        case "severity-asc":
          return severityOrder[a.severity] - severityOrder[b.severity]
        case "priority":
          return getPriorityScore(b) - getPriorityScore(a)
        case "machine":
          return a.machine_name.localeCompare(b.machine_name)
        default:
          return 0
      }
    })

    return filtered
  }, [alerts, searchTerm, severityFilter, statusFilter, machineFilter, dateRangeFilter, sortBy])

  // Estatísticas
  const stats = useMemo(() => calculateAlertStats(alerts), [alerts])
  const mttr = useMemo(() => calculateMTTR(alerts), [alerts])
  const responseTime = useMemo(() => calculateResponseTime(alerts), [alerts])
  const resolutionRate = useMemo(() => calculateResolutionRate(alerts), [alerts])
  const trends = useMemo(() => getAlertTrends(alerts, 30), [alerts])
  const recurringAlerts = useMemo(() => getRecurringAlerts(alerts), [alerts])
  const machineData = useMemo(() => getAlertsByMachine(alerts), [alerts])
  const timelineData = useMemo(() => getAlertTimeline(alerts, 7), [alerts])
  const heatmapData = useMemo(() => getAlertHeatmap(alerts), [alerts])

  // Lista de máquinas únicas
  const machines = useMemo(() => {
    return [...new Set(alerts.map((alert) => alert.machine_name))].sort()
  }, [alerts])

  const clearFilters = () => {
    setSearchTerm("")
    setSeverityFilter("all")
    setStatusFilter("all")
    setMachineFilter("all")
    setDateRangeFilter("all")
    setSortBy("date-desc")
  }

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Alertas do Sistema</h1>
              <p className="text-gray-400">Monitore e gerencie todos os alertas em tempo real</p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setNotificationsEnabled(!notificationsEnabled)}
                className={notificationsEnabled ? "border-green-900 text-green-400" : "border-gray-700 text-gray-400"}
              >
                {notificationsEnabled ? (
                  <>
                    <Bell className="w-4 h-4 mr-2" />
                    Notificações Ativas
                  </>
                ) : (
                  <>
                    <BellOff className="w-4 h-4 mr-2" />
                    Notificações Desativadas
                  </>
                )}
              </Button>
            </div>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="alerts" className="w-full">
            <TabsList className="bg-gray-900 border border-gray-800">
              <TabsTrigger value="alerts" className="data-[state=active]:bg-gray-800">
                <LayoutList className="w-4 h-4 mr-2" />
                Alertas
              </TabsTrigger>
              <TabsTrigger value="analytics" className="data-[state=active]:bg-gray-800">
                <BarChart3 className="w-4 h-4 mr-2" />
                Analytics
              </TabsTrigger>
              <TabsTrigger value="export" className="data-[state=active]:bg-gray-800">
                <Download className="w-4 h-4 mr-2" />
                Exportar
              </TabsTrigger>
            </TabsList>

            {/* Tab: Alertas */}
            <TabsContent value="alerts" className="space-y-6 mt-6">
              {/* Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card className="bg-gray-900 border-red-900/30 hover:border-red-900/50 transition-colors">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-400 mb-1">Críticos</p>
                        <p className="text-3xl font-bold text-red-400">{stats.critical || 0}</p>
                      </div>
                      <XCircle className="w-10 h-10 text-red-400 opacity-50" />
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-gray-900 border-orange-900/30 hover:border-orange-900/50 transition-colors">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-400 mb-1">Altos</p>
                        <p className="text-3xl font-bold text-orange-400">{stats.high || 0}</p>
                      </div>
                      <AlertTriangle className="w-10 h-10 text-orange-400 opacity-50" />
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-gray-900 border-yellow-900/30 hover:border-yellow-900/50 transition-colors">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-400 mb-1">Ativos</p>
                        <p className="text-3xl font-bold text-yellow-400">{stats.active || 0}</p>
                      </div>
                      <AlertTriangle className="w-10 h-10 text-yellow-400 opacity-50" />
                    </div>
                  </CardContent>
                </Card>
                <Card className="bg-gray-900 border-green-900/30 hover:border-green-900/50 transition-colors">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-400 mb-1">Resolvidos</p>
                        <p className="text-3xl font-bold text-green-400">{stats.resolved || 0}</p>
                      </div>
                      <CheckCircle className="w-10 h-10 text-green-400 opacity-50" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Filtros */}
              <AlertsFilters
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                severityFilter={severityFilter}
                setSeverityFilter={setSeverityFilter}
                statusFilter={statusFilter}
                setStatusFilter={setStatusFilter}
                machineFilter={machineFilter}
                setMachineFilter={setMachineFilter}
                dateRangeFilter={dateRangeFilter}
                setDateRangeFilter={setDateRangeFilter}
                sortBy={sortBy}
                setSortBy={setSortBy}
                machines={machines}
                onClearFilters={clearFilters}
              />

              {/* View Mode Toggle */}
              <div className="flex items-center justify-between">
                <p className="text-gray-400">
                  {filteredAndSortedAlerts.length} {filteredAndSortedAlerts.length === 1 ? "alerta encontrado" : "alertas encontrados"}
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setViewMode("list")}
                    className={viewMode === "list" ? "border-pirelli-red text-pirelli-red" : "border-gray-700 text-gray-400"}
                  >
                    <LayoutList className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setViewMode("grid")}
                    className={viewMode === "grid" ? "border-pirelli-red text-pirelli-red" : "border-gray-700 text-gray-400"}
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Alerts List/Grid */}
              {loading ? (
                <Card className="bg-gray-900 border-gray-800">
                  <CardContent className="py-12">
                    <div className="text-center">
                      <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pirelli-red"></div>
                      <p className="text-gray-400 mt-4">Carregando alertas...</p>
                    </div>
                  </CardContent>
                </Card>
              ) : filteredAndSortedAlerts.length === 0 ? (
                <Card className="bg-gray-900 border-gray-800">
                  <CardContent className="py-12">
                    <div className="text-center">
                      <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                      <p className="text-gray-400 text-lg">Nenhum alerta encontrado</p>
                      <p className="text-gray-500 text-sm mt-2">
                        {searchTerm || severityFilter !== "all" || statusFilter !== "all"
                          ? "Tente ajustar os filtros"
                          : "Todos os sistemas operando normalmente"}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ) : viewMode === "grid" ? (
                <AlertsGrid
                  alerts={filteredAndSortedAlerts}
                  onAcknowledge={handleAcknowledge}
                  onResolve={handleResolve}
                />
              ) : (
                <Card className="bg-gray-900 border-gray-800">
                  <CardHeader>
                    <CardTitle className="text-white flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-pirelli-red" />
                      Lista de Alertas
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {filteredAndSortedAlerts.map((alert) => {
                        const severityConf = severityConfig[alert.severity]
                        const statusConf = statusConfig[alert.status]
                        const SeverityIcon = severityConf.icon
                        const StatusIcon = statusConf.icon
                        const priorityScore = getPriorityScore(alert)

                        return (
                          <div
                            key={alert.id}
                            className={`p-5 bg-gray-800 rounded-lg border transition-all duration-200 hover:shadow-lg ${
                              alert.status === "active" && alert.severity === "critical"
                                ? "border-red-900 animate-pulse"
                                : "border-gray-700 hover:border-gray-600"
                            }`}
                          >
                            <div className="flex items-start justify-between mb-3">
                              <div className="flex items-center gap-3">
                                <div className={`p-2 rounded-full bg-gray-900 ${severityConf.color}`}>
                                  <SeverityIcon className="w-5 h-5" />
                                </div>
                                <div>
                                  <h3 className="text-white font-semibold text-lg">{alert.type}</h3>
                                  <p className="text-sm text-gray-400">{alert.machine_name}</p>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className={severityConf.className}>
                                  {severityConf.label}
                                </Badge>
                                <Badge variant="outline" className={statusConf.className}>
                                  <StatusIcon className="w-3 h-3 mr-1" />
                                  {statusConf.label}
                                </Badge>
                                {sortBy === "priority" && (
                                  <Badge variant="outline" className="bg-purple-900/30 text-purple-400 border-purple-900">
                                    Prioridade: {priorityScore}
                                  </Badge>
                                )}
                              </div>
                            </div>

                            <p className="text-gray-300 mb-4 leading-relaxed">{alert.message}</p>

                            {alert.value !== undefined && alert.threshold !== undefined && (
                              <div className="flex items-center gap-6 text-sm mb-4 p-3 bg-gray-900 rounded-md">
                                <div>
                                  <span className="text-gray-400">Valor Atual: </span>
                                  <strong className="text-white text-lg">{alert.value}</strong>
                                </div>
                                <div>
                                  <span className="text-gray-400">Limite: </span>
                                  <strong className="text-white text-lg">{alert.threshold}</strong>
                                </div>
                                <div>
                                  <span className="text-gray-400">Diferença: </span>
                                  <strong
                                    className={`text-lg ${alert.value > alert.threshold ? "text-red-400" : "text-green-400"}`}
                                  >
                                    {Math.abs(alert.value - alert.threshold).toFixed(1)}
                                  </strong>
                                </div>
                              </div>
                            )}

                            <div className="flex items-center justify-between pt-3 border-t border-gray-700">
                              <span className="text-xs text-gray-500 flex items-center gap-2">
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
                                    onClick={() => handleAcknowledge(alert.id)}
                                    className="border-yellow-900 text-yellow-400 hover:bg-yellow-900/20 transition-colors"
                                  >
                                    <Clock className="w-3 h-3 mr-1" />
                                    Reconhecer
                                  </Button>
                                )}
                                {alert.status !== "resolved" && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => handleResolve(alert.id)}
                                    className="border-green-900 text-green-400 hover:bg-green-900/20 transition-colors"
                                  >
                                    <CheckCircle className="w-3 h-3 mr-1" />
                                    Resolver
                                  </Button>
                                )}
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            {/* Tab: Analytics */}
            <TabsContent value="analytics" className="space-y-6 mt-6">
              {/* Métricas */}
              <AlertMetrics
                mttr={mttr}
                responseTime={responseTime}
                resolutionRate={resolutionRate}
                trends={trends}
                recurringAlerts={recurringAlerts}
              />

              {/* Alertas Recorrentes */}
              <RecurringAlerts recurringAlerts={recurringAlerts} />

              {/* Gráficos */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <AlertsTimeline data={timelineData} />
                <AlertsBySeverity data={stats} />
                <AlertsByMachine data={machineData} />
                <AlertsHeatmap data={heatmapData} />
              </div>
            </TabsContent>

            {/* Tab: Exportar */}
            <TabsContent value="export" className="space-y-6 mt-6">
              <AlertExport alerts={filteredAndSortedAlerts} stats={stats} />
            </TabsContent>
          </Tabs>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
