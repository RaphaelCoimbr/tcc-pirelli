"use client"

import React, { useEffect, useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card"
import { Badge } from "./ui/badge"
import { AlertCircle, Zap, Gauge, TrendingUp, TrendingDown } from "lucide-react"
import {
  generateDiagnosis,
  getColorClass,
  getStatusIcon,
  LIMITS_440V,
} from "@/lib/monitoring-rules-440v"

/**
 * Componente de Monitoramento Elétrico para Máquinas em 440V
 * Exibe em tempo real: Tensão, Corrente, Potência com cores (verde/amarelo/vermelho)
 */
export function ElectricalMonitor440V({ voltage, current, temperature, vibration }) {
  const [diagnosis, setDiagnosis] = useState(null)

  useEffect(() => {
    if (voltage !== null && current !== null) {
      const diag = generateDiagnosis(voltage, current, temperature, vibration)
      setDiagnosis(diag)
    }
  }, [voltage, current, temperature, vibration])

  if (!diagnosis) {
    return <div className="text-gray-400">Carregando dados...</div>
  }

  const voltageColor = diagnosis.voltage.color
  const currentColor = diagnosis.current.color
  const powerColor = diagnosis.power.value > 60 ? "red" : diagnosis.power.value > 40 ? "yellow" : "green"
  const overallColor = diagnosis.overall.color

  return (
    <div className="space-y-4">
      {/* Card Principal - Status Geral */}
      <Card className={`border-2 ${getColorClass(overallColor, "border")}`}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <Zap className={`w-5 h-5 ${getColorClass(overallColor, "text")}`} />
            Monitoramento Elétrico 440V
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Tensão */}
            <div className={`p-4 rounded-lg ${getColorClass(voltageColor, "bg")} border ${getColorClass(voltageColor, "border")}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-300 text-sm">Tensão</span>
                <span className={`text-xs font-bold ${getColorClass(voltageColor, "text")}`}>
                  {getStatusIcon(diagnosis.voltage.status)} {diagnosis.voltage.status.toUpperCase()}
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className={`text-3xl font-bold ${getColorClass(voltageColor, "text")}`}>
                  {voltage}
                </span>
                <span className="text-gray-400">V</span>
              </div>
              <div className="text-xs text-gray-400 mt-2">
                Normal: {diagnosis.voltage.normal_range}
              </div>
            </div>

            {/* Corrente */}
            <div className={`p-4 rounded-lg ${getColorClass(currentColor, "bg")} border ${getColorClass(currentColor, "border")}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-300 text-sm">Corrente</span>
                <span className={`text-xs font-bold ${getColorClass(currentColor, "text")}`}>
                  {getStatusIcon(diagnosis.current.status)} {diagnosis.current.label}
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className={`text-3xl font-bold ${getColorClass(currentColor, "text")}`}>
                  {current}
                </span>
                <span className="text-gray-400">A</span>
              </div>
              <div className="text-xs text-gray-400 mt-2">
                Normal: {diagnosis.current.normal_range}
              </div>
            </div>

            {/* Potência */}
            <div className={`p-4 rounded-lg ${getColorClass(powerColor, "bg")} border ${getColorClass(powerColor, "border")}`}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-300 text-sm">Potência</span>
                <span className={`text-xs font-bold ${getColorClass(powerColor, "text")}`}>
                  {diagnosis.power.value > 60 ? "ALTA" : diagnosis.power.value > 40 ? "MÉDIA" : "BAIXA"}
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className={`text-3xl font-bold ${getColorClass(powerColor, "text")}`}>
                  {diagnosis.power.value}
                </span>
                <span className="text-gray-400">kW</span>
              </div>
              <div className="text-xs text-gray-400 mt-2">
                Fórmula: {diagnosis.power.formula}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Card de Alertas */}
      {diagnosis.alerts.length > 0 && (
        <Card className="border-2 border-yellow-500 bg-yellow-950/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-yellow-400">
              <AlertCircle className="w-5 h-5" />
              Alertas Detectados ({diagnosis.alerts.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {diagnosis.alerts.map((alert, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-lg border-l-4 ${
                    alert.severity === "critical"
                      ? "bg-red-950/30 border-l-red-500 text-red-300"
                      : alert.severity === "warning"
                      ? "bg-yellow-950/30 border-l-yellow-500 text-yellow-300"
                      : "bg-blue-950/30 border-l-blue-500 text-blue-300"
                  }`}
                >
                  <div className="font-semibold text-sm">{alert.type}</div>
                  <div className="text-xs mt-1">{alert.message}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Card de Status Geral */}
      <Card className={`border-2 ${getColorClass(overallColor, "border")}`}>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Status Geral da Máquina</p>
              <p className={`text-2xl font-bold mt-1 ${getColorClass(overallColor, "text")}`}>
                {getStatusIcon(diagnosis.overall.status)} {diagnosis.overall.status.toUpperCase()}
              </p>
            </div>
            <Badge
              className={`px-4 py-2 text-base ${
                overallColor === "green"
                  ? "bg-green-900 text-green-300"
                  : overallColor === "yellow"
                  ? "bg-yellow-900 text-yellow-300"
                  : overallColor === "red"
                  ? "bg-red-900 text-red-300"
                  : "bg-gray-900 text-gray-300"
              }`}
            >
              {diagnosis.overall.severity.toUpperCase()}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

/**
 * Componente compacto para exibição em cards de máquina
 */
export function ElectricalStatusBadge({ voltage, current }) {
  const diagnosis = generateDiagnosis(voltage, current)
  const color = diagnosis.overall.color

  const colorClasses = {
    green: "bg-green-900/30 text-green-400 border-green-500",
    yellow: "bg-yellow-900/30 text-yellow-400 border-yellow-500",
    red: "bg-red-900/30 text-red-400 border-red-500",
    gray: "bg-gray-900/30 text-gray-400 border-gray-500",
  }

  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border ${colorClasses[color]}`}>
      <Zap className="w-4 h-4" />
      <span className="text-xs font-semibold">
        {voltage}V / {current}A
      </span>
      <span className="text-xs opacity-75">
        {diagnosis.overall.status === "normal" ? "✓" : diagnosis.overall.status === "warning" ? "⚠" : "🔴"}
      </span>
    </div>
  )
}

/**
 * Componente de indicador de saúde elétrica
 */
export function ElectricalHealthIndicator({ voltage, current }) {
  const diagnosis = generateDiagnosis(voltage, current)

  // Calcular score de saúde (0-100)
  let healthScore = 100

  if (diagnosis.overall.severity === "critical") {
    healthScore = 20
  } else if (diagnosis.overall.severity === "warning") {
    healthScore = 60
  } else if (diagnosis.overall.severity === "info") {
    healthScore = 80
  }

  const getHealthColor = (score) => {
    if (score >= 80) return "text-green-500"
    if (score >= 60) return "text-yellow-500"
    return "text-red-500"
  }

  return (
    <div className="flex items-center gap-3">
      <div className="relative w-16 h-16">
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="#374151"
            strokeWidth="8"
          />
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            strokeDasharray={`${(healthScore / 100) * 283} 283`}
            className={getHealthColor(healthScore)}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`text-lg font-bold ${getHealthColor(healthScore)}`}>
            {healthScore}%
          </span>
        </div>
      </div>
      <div>
        <p className="text-gray-400 text-sm">Saúde Elétrica</p>
        <p className={`text-sm font-semibold ${getHealthColor(healthScore)}`}>
          {diagnosis.overall.status === "normal"
            ? "Excelente"
            : diagnosis.overall.status === "warning"
            ? "Atenção"
            : diagnosis.overall.status === "critical"
            ? "Crítico"
            : "Desconhecido"}
        </p>
      </div>
    </div>
  )
}
