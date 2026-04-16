"use client"

import { ProtectedRoute } from "@/components/protected-route"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/lib/auth-context"
import { Badge } from "@/components/ui/badge"
import { User, Database, Bell, Shield } from "lucide-react"

export default function SettingsPage() {
  const { user } = useAuth()

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Configurações</h1>
            <p className="text-gray-400">Gerencie do sistema</p>
          </div>

          {/* User Info */}
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <User className="w-5 h-5" />
                Informações do Usuário
              </CardTitle>
              <CardDescription className="text-gray-400">Detalhes da sua conta</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Nome</span>
                <span className="text-white font-medium">{user?.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Email</span>
                <span className="text-white font-medium">{user?.email}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Função</span>
                <Badge className="bg-pirelli-red text-white">{user?.role}</Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-400">Área de Atuação</span>
                <Badge variant="outline" className={user?.area === 'elétrica' ? 'bg-yellow-900/30 text-yellow-500 border-yellow-900' : 'bg-blue-900/30 text-blue-500 border-blue-900'}>
                  {user?.area ? user.area.charAt(0).toUpperCase() + user.area.slice(1) : 'Não definida'}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* System Settings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-gray-900 border-gray-800">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Database className="w-5 h-5" />
                  Banco de Dados
                </CardTitle>
                <CardDescription className="text-gray-400">Configurações de integração</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Status</span>
                    <Badge className="bg-green-900/30 text-green-400">Conectado</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Tipo</span>
                    <span className="text-white">PostgreSQL</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Tabelas</span>
                    <span className="text-white">5</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gray-900 border-gray-800">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Bell className="w-5 h-5" />
                  Notificações
                </CardTitle>
                <CardDescription className="text-gray-400">Preferências de alertas</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Alertas Críticos</span>
                    <Badge className="bg-green-900/30 text-green-400">Ativo</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Email</span>
                    <Badge className="bg-green-900/30 text-green-400">Ativo</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Intervalo</span>
                    <span className="text-white">30 segundos</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* API Settings */}
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white flex items-center gap-2">
                <Shield className="w-5 h-5" />
                API FastAPI
              </CardTitle>
              <CardDescription className="text-gray-400">Configurações da API REST</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div>
                  <label className="text-sm text-gray-400">Endpoint</label>
                  <p className="text-white font-mono text-sm bg-gray-800 p-2 rounded mt-1">
                    {process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}
                  </p>
                </div>
                <div>
                  <label className="text-sm text-gray-400">Documentação</label>
                  <p className="text-white font-mono text-sm bg-gray-800 p-2 rounded mt-1">
                    {process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"}/docs
                  </p>
                </div>
                <div>
                  <label className="text-sm text-gray-400">Versão</label>
                  <p className="text-white text-sm mt-1">v1.0.0</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
