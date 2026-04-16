"use client"

import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { ProtectedRoute } from "@/components/protected-route"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Activity, User, Settings, AlertTriangle, Wrench, Clock } from "lucide-react"
import { apiClient } from "@/lib/api-client"
import { formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"

export default function HistoryPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState("all")
  const [events, setEvents] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadHistory()
    const interval = setInterval(loadHistory, 30000) // Refresh every 30 seconds
    return () => clearInterval(interval)
  }, [filterType])

  const loadHistory = async () => {
    try {
      const data = await apiClient.getActivityHistory(filterType)
      setEvents(data)
    } catch (error) {
      console.error("Failed to load history:", error)
    } finally {
      setLoading(false)
    }
  }

  const getEventIcon = (type) => {
    switch (type) {
      case "alert_created":
      case "alert_acknowledged":
      case "alert_resolved":
        return <AlertTriangle className="w-5 h-5" />
      case "user_login":
      case "user_logout":
        return <User className="w-5 h-5" />
      case "machine_online":
      case "machine_offline":
        return <Activity className="w-5 h-5" />
      case "machine_maintenance":
        return <Wrench className="w-5 h-5" />
      case "settings_changed":
        return <Settings className="w-5 h-5" />
      default:
        return <Clock className="w-5 h-5" />
    }
  }

  const getEventColor = (type) => {
    switch (type) {
      case "alert_created":
        return "bg-red-600/20 text-red-500"
      case "alert_resolved":
        return "bg-green-600/20 text-green-500"
      case "alert_acknowledged":
        return "bg-yellow-600/20 text-yellow-500"
      case "user_login":
      case "user_logout":
        return "bg-blue-600/20 text-blue-500"
      case "machine_online":
        return "bg-green-600/20 text-green-500"
      case "machine_offline":
        return "bg-gray-600/20 text-gray-500"
      case "machine_maintenance":
        return "bg-orange-600/20 text-orange-500"
      case "settings_changed":
        return "bg-purple-600/20 text-purple-500"
      default:
        return "bg-gray-600/20 text-gray-500"
    }
  }

  const getEventTypeLabel = (type) => {
    const labels = {
      alert_created: "Alerta",
      alert_acknowledged: "Alerta",
      alert_resolved: "Alerta",
      user_login: "Usuário",
      user_logout: "Usuário",
      machine_online: "Máquina",
      machine_offline: "Máquina",
      machine_maintenance: "Manutenção",
      settings_changed: "Configuração",
    }
    return labels[type] || "Evento"
  }

  const filteredEvents = events.filter((event) => {
    const matchesSearch =
      event.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.machine.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.details.toLowerCase().includes(searchTerm.toLowerCase())

    return matchesSearch
  })

  // Calculate statistics
  const totalEvents = events.length
  const alertEvents = events.filter((e) => e.type.startsWith("alert_")).length
  const machineEvents = events.filter((e) => e.type.startsWith("machine_")).length
  const userEvents = events.filter((e) => e.type.startsWith("user_")).length

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-white">Histórico de Atividades</h1>
            <p className="text-gray-400 mt-1">Registro completo de eventos do sistema</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="pt-6">
                <p className="text-sm text-gray-400 mb-1">Total</p>
                <p className="text-2xl font-bold text-white">{totalEvents}</p>
              </CardContent>
            </Card>
            <Card className="bg-gray-900 border-red-900/30">
              <CardContent className="pt-6">
                <p className="text-sm text-gray-400 mb-1">Alertas</p>
                <p className="text-2xl font-bold text-red-400">{alertEvents}</p>
              </CardContent>
            </Card>
            <Card className="bg-gray-900 border-blue-900/30">
              <CardContent className="pt-6">
                <p className="text-sm text-gray-400 mb-1">Máquinas</p>
                <p className="text-2xl font-bold text-blue-400">{machineEvents}</p>
              </CardContent>
            </Card>
            <Card className="bg-gray-900 border-green-900/30">
              <CardContent className="pt-6">
                <p className="text-sm text-gray-400 mb-1">Usuários</p>
                <p className="text-2xl font-bold text-green-400">{userEvents}</p>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Registro de Eventos
              </CardTitle>
              <div className="flex flex-col sm:flex-row gap-4 mt-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Buscar eventos..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-gray-800 border-gray-700 text-white"
                  />
                </div>
                <Select value={filterType} onValueChange={setFilterType}>
                  <SelectTrigger className="w-full sm:w-[200px] bg-gray-800 border-gray-700 text-white">
                    <SelectValue placeholder="Filtrar por tipo" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-700">
                    <SelectItem value="all">Todos</SelectItem>
                    <SelectItem value="alert_created">Alertas Criados</SelectItem>
                    <SelectItem value="alert_resolved">Alertas Resolvidos</SelectItem>
                    <SelectItem value="machine_maintenance">Manutenção</SelectItem>
                    <SelectItem value="machine_online">Máquinas Online</SelectItem>
                    <SelectItem value="machine_offline">Máquinas Offline</SelectItem>
                    <SelectItem value="user_login">Login</SelectItem>
                    <SelectItem value="settings_changed">Configurações</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <p className="text-center text-gray-400 py-8">Carregando histórico...</p>
              ) : filteredEvents.length === 0 ? (
                <p className="text-center text-gray-400 py-8">Nenhum evento encontrado</p>
              ) : (
                <div className="space-y-3">
                  {filteredEvents.map((event) => (
                    <div
                      key={event.id}
                      className="flex items-start gap-4 p-4 bg-gray-800 rounded-lg hover:bg-gray-700 transition-colors"
                    >
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${getEventColor(event.type)}`}
                      >
                        {getEventIcon(event.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <h4 className="text-white font-medium">{event.description}</h4>
                          <Badge variant="outline" className="border-gray-600 text-gray-300 text-xs">
                            {getEventTypeLabel(event.type)}
                          </Badge>
                          {event.machine !== "-" && (
                            <Badge variant="outline" className="border-gray-600 text-gray-300 text-xs">
                              {event.machine}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-gray-400 mb-2">{event.details}</p>
                        <div className="flex items-center gap-3 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <User className="w-3 h-3" />
                            {event.user}
                          </span>
                          <span>•</span>
                          <span>
                            {formatDistanceToNow(new Date(event.timestamp), {
                              addSuffix: true,
                              locale: ptBR,
                            })}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
