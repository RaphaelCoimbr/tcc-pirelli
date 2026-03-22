"use client"

import { useEffect, useState } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { apiClient } from "@/lib/api-client"
import { Activity, Plus, Search, Eye } from "lucide-react"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"

const statusConfig = {
  online: { label: "Online", className: "bg-green-900/30 text-green-400 border-green-900" },
  offline: { label: "Offline", className: "bg-gray-900/30 text-gray-400 border-gray-700" },
  alert: { label: "Alerta", className: "bg-red-900/30 text-red-400 border-red-900" },
  maintenance: { label: "Manutenção", className: "bg-yellow-900/30 text-yellow-400 border-yellow-900" },
}

export default function MachinesPage() {
  const [machines, setMachines] = useState([])
  const [filteredMachines, setFilteredMachines] = useState([])
  const [searchQuery, setSearchQuery] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadMachines()
  }, [])

  useEffect(() => {
    if (searchQuery) {
      const filtered = machines.filter(
        (machine) =>
          machine.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          machine.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
          machine.location.toLowerCase().includes(searchQuery.toLowerCase()),
      )
      setFilteredMachines(filtered)
    } else {
      setFilteredMachines(machines)
    }
  }, [searchQuery, machines])

  const loadMachines = async () => {
    try {
      const data = await apiClient.getMachines()
      setMachines(data)
      setFilteredMachines(data)
    } catch (error) {
      console.error("Failed to load machines:", error)
    } finally {
      setLoading(false)
    }
  }

  const statusCounts = machines.reduce(
    (acc, machine) => {
      acc[machine.status] = (acc[machine.status] || 0) + 1
      return acc
    },
    {},
  )

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Máquinas</h1>
              <p className="text-gray-400">Gerencie todas do sistema</p>
            </div>
            <Button className="bg-pirelli-red hover:bg-red-700 text-white">
              <Plus className="w-4 h-4 mr-2" />
              Adicionar Máquina
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="pt-6">
                <p className="text-sm text-gray-400 mb-1">Total</p>
                <p className="text-2xl font-bold text-white">{machines.length}</p>
              </CardContent>
            </Card>
            <Card className="bg-gray-900 border-green-900/30">
              <CardContent className="pt-6">
                <p className="text-sm text-gray-400 mb-1">Online</p>
                <p className="text-2xl font-bold text-green-400">{statusCounts.online || 0}</p>
              </CardContent>
            </Card>
            <Card className="bg-gray-900 border-red-900/30">
              <CardContent className="pt-6">
                <p className="text-sm text-gray-400 mb-1">Alerta</p>
                <p className="text-2xl font-bold text-red-400">{statusCounts.alert || 0}</p>
              </CardContent>
            </Card>
            <Card className="bg-gray-900 border-yellow-900/30">
              <CardContent className="pt-6">
                <p className="text-sm text-gray-400 mb-1">Manutenção</p>
                <p className="text-2xl font-bold text-yellow-400">{statusCounts.maintenance || 0}</p>
              </CardContent>
            </Card>
            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="pt-6">
                <p className="text-sm text-gray-400 mb-1">Offline</p>
                <p className="text-2xl font-bold text-gray-400">{statusCounts.offline || 0}</p>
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
                Lista de Máquinas
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <p className="text-center text-gray-400 py-8">Carregando...</p>
              ) : filteredMachines.length === 0 ? (
                <p className="text-center text-gray-400 py-8">
                  {searchQuery ? "Nenhuma máquina encontrada" : "Nenhuma máquina cadastrada"}
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-800">
                        <th className="text-left text-sm font-medium text-gray-400 pb-3">Máquina</th>
                        <th className="text-left text-sm font-medium text-gray-400 pb-3">Tipo</th>
                        <th className="text-left text-sm font-medium text-gray-400 pb-3">Localização</th>
                        <th className="text-left text-sm font-medium text-gray-400 pb-3">Status</th>
                        <th className="text-left text-sm font-medium text-gray-400 pb-3">Última Leitura</th>
                        <th className="text-right text-sm font-medium text-gray-400 pb-3">Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredMachines.map((machine) => {
                        const config = (statusConfig[machine.status] || statusConfig.online)
                        const lastReading = machine.last_reading
                          ? formatDistanceToNow(new Date(machine.last_reading), {
                              addSuffix: true,
                              locale: ptBR,
                            })
                          : "Sem leituras"

                        return (
                          <tr key={machine.id} className="border-b border-gray-800 hover:bg-gray-800/50">
                            <td className="py-4 text-white font-medium">{machine.name}</td>
                            <td className="py-4 text-gray-400">{machine.type}</td>
                            <td className="py-4 text-gray-400">{machine.location}</td>
                            <td className="py-4">
                              <Badge variant="outline" className={config.className}>
                                {config.label}
                              </Badge>
                            </td>
                            <td className="py-4 text-gray-400 text-sm">{lastReading}</td>
                            <td className="py-4 text-right">
                              <Link href={`/machines/${machine.id}`}>
                                <Button variant="ghost" size="sm" className="text-gray-400 hover:text-white">
                                  <Eye className="w-4 h-4 mr-1" />
                                  Detalhes
                                </Button>
                              </Link>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
