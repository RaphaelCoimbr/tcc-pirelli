"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Clock, TrendingUp, TrendingDown, Activity, CheckCircle2, AlertTriangle } from "lucide-react"

export function AlertMetrics({ mttr, responseTime, resolutionRate, trends, recurringAlerts }) {
  const formatTime = (minutes) => {
    if (minutes < 60) return `${minutes}min`
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return `${hours}h ${mins}min`
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {/* MTTR */}
      <Card className="bg-gray-900 border-gray-800 hover:border-gray-700 transition-colors">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-400">Tempo Médio de Resolução</CardTitle>
          <Clock className="h-4 w-4 text-blue-400" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-white">{formatTime(mttr)}</div>
          <p className="text-xs text-gray-500 mt-1">MTTR - Mean Time To Resolve</p>
        </CardContent>
      </Card>

      {/* Tempo de Resposta */}
      <Card className="bg-gray-900 border-gray-800 hover:border-gray-700 transition-colors">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-400">Tempo Médio de Resposta</CardTitle>
          <Activity className="h-4 w-4 text-green-400" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-white">{formatTime(responseTime)}</div>
          <p className="text-xs text-gray-500 mt-1">Tempo até reconhecimento</p>
        </CardContent>
      </Card>

      {/* Taxa de Resolução */}
      <Card className="bg-gray-900 border-gray-800 hover:border-gray-700 transition-colors">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-400">Taxa de Resolução</CardTitle>
          <CheckCircle2 className="h-4 w-4 text-green-400" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-white">{resolutionRate}%</div>
          <p className="text-xs text-gray-500 mt-1">Alertas resolvidos do total</p>
        </CardContent>
      </Card>

      {/* Tendência */}
      <Card className="bg-gray-900 border-gray-800 hover:border-gray-700 transition-colors">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-400">Tendência (30 dias)</CardTitle>
          {trends.direction === "up" ? (
            <TrendingUp className="h-4 w-4 text-red-400" />
          ) : trends.direction === "down" ? (
            <TrendingDown className="h-4 w-4 text-green-400" />
          ) : (
            <Activity className="h-4 w-4 text-yellow-400" />
          )}
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-white">
            {trends.trend > 0 ? "+" : ""}
            {trends.trend}%
          </div>
          <p className="text-xs text-gray-500 mt-1">
            {trends.current} alertas (anterior: {trends.previous})
          </p>
        </CardContent>
      </Card>

      {/* Alertas Recorrentes */}
      <Card className="bg-gray-900 border-gray-800 hover:border-gray-700 transition-colors">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium text-gray-400">Alertas Recorrentes</CardTitle>
          <AlertTriangle className="h-4 w-4 text-orange-400" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-white">{recurringAlerts.length}</div>
          <p className="text-xs text-gray-500 mt-1">Problemas repetidos identificados</p>
        </CardContent>
      </Card>

      {/* Alerta Mais Recorrente */}
      {recurringAlerts.length > 0 && (
        <Card className="bg-gray-900 border-gray-800 hover:border-gray-700 transition-colors">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-400">Problema Mais Frequente</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-400" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold text-white truncate">{recurringAlerts[0].type}</div>
            <p className="text-xs text-gray-500 mt-1">
              {recurringAlerts[0].machine} - {recurringAlerts[0].count}x
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
