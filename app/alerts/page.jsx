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

export default function AlertsPage() {
  const [alerts, setAlerts] = useState([])
  const [loading, setLoading] = useState(true)
  const [notificationsEnabled, setNotificationsEnabled] = useState(true)
  const [previousAlertCount, setPreviousAlertCount] = useState(0)
  const [viewMode, setViewMode] = useState("grid")

  // Filtros
  const [searchTerm, setSearchTerm] = useState("")
  const [severityFilter, setSeverityFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [machineFilter, setMachineFilter] = useState("all")
  const [dateRangeFilter, setDateRangeFilter] = useState("all")
  const [sortBy, setSortBy] = useState("date-desc")

  useEffect(() => {
    loadAlerts()
    // Atualizar a cada 15 segundos para sincronização em tempo real com a Manutenção
    const interval = setInterval(loadAlerts, 15000)
    return () => clearInterval(interval)
  }, [])

  const loadAlerts = async () => {
    try {
      const data = await apiClient.getAlerts()
      const activeAlerts = data.filter((a) => a.status === "active")
      const criticalAlerts = activeAlerts.filter((a) => a.severity === "critical")

      if (notificationsEnabled && criticalAlerts.length > 0 && criticalAlerts.length > previousAlertCount) {
        playAlertSound()
        showNotification("Novo Alerta Crítico!", "Verifique o sistema de manutenção")
      }

      setPreviousAlertCount(criticalAlerts.length)
      setAlerts(data)
    } catch (error) {
      console.error("Failed to load alerts:", error)
    } finally {
      setLoading(false)
    }
  }

  const playAlertSound = () => {
    try {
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
    } catch (e) {}
  }

  const showNotification = (title, body) => {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(title, { body, icon: "/icon.svg" })
    }
  }

  // Filtros e ordenação
  const filteredAndSortedAlerts = useMemo(() => {
    let filtered = [...alerts]
    if (searchTerm) {
      const search = searchTerm.toLowerCase()
      filtered = filtered.filter(a => 
        a.type.toLowerCase().includes(search) || 
        a.machine_name.toLowerCase().includes(search)
      )
    }
    if (severityFilter !== "all") filtered = filtered.filter(a => a.severity === severityFilter)
    if (statusFilter !== "all") filtered = filtered.filter(a => a.status === statusFilter)
    if (machineFilter !== "all") filtered = filtered.filter(a => a.machine_name === machineFilter)
    
    filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    return filtered
  }, [alerts, searchTerm, severityFilter, statusFilter, machineFilter, sortBy])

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
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Alertas do Sistema</h1>
              <p className="text-gray-400">Problemas detectados geram chamados automáticos na Manutenção</p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setNotificationsEnabled(!notificationsEnabled)}
                className="border-gray-700 text-gray-400 hover:text-white"
              >
                {notificationsEnabled ? <Bell className="w-4 h-4 mr-2" /> : <BellOff className="w-4 h-4 mr-2" />}
                {notificationsEnabled ? "Notificações ON" : "Notificações OFF"}
              </Button>
            </div>
          </div>

          <Tabs defaultValue="active" className="w-full">
            <TabsList className="bg-gray-900 border-gray-800">
              <TabsTrigger value="active">Alertas Ativos</TabsTrigger>
              <TabsTrigger value="history">Histórico de Alertas</TabsTrigger>
              <TabsTrigger value="analytics">Análise de Dados</TabsTrigger>
            </TabsList>

            <TabsContent value="active" className="mt-6 space-y-6">
              <AlertsFilters 
                searchTerm={searchTerm} setSearchTerm={setSearchTerm}
                severityFilter={severityFilter} setSeverityFilter={setSeverityFilter}
                statusFilter={statusFilter} setStatusFilter={setStatusFilter}
                machineFilter={machineFilter} setMachineFilter={setMachineFilter}
                onClearFilters={clearFilters}
                machines={[...new Set(alerts.map(a => a.machine_name))]}
              />
              <AlertsGrid alerts={filteredAndSortedAlerts.filter(a => a.status !== 'resolved')} />
            </TabsContent>

            <TabsContent value="history" className="mt-6">
              <AlertsGrid alerts={filteredAndSortedAlerts.filter(a => a.status === 'resolved')} />
            </TabsContent>

            <TabsContent value="analytics" className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <AlertsBySeverity alerts={alerts} />
                <AlertsByMachine alerts={alerts} />
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
