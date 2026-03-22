import { differenceInHours, differenceInMinutes, startOfDay, endOfDay, subDays, format } from "date-fns"

export const calculateAlertStats = (alerts) => {
  const stats = {
    total: alerts.length,
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    active: 0,
    acknowledged: 0,
    resolved: 0,
  }

  alerts.forEach((alert) => {
    stats[alert.severity]++
    stats[alert.status]++
  })

  return stats
}

export const calculateMTTR = (alerts) => {
  // Mean Time To Resolve - Tempo médio para resolver
  const resolvedAlerts = alerts.filter((alert) => alert.resolved_at)

  if (resolvedAlerts.length === 0) return 0

  const totalMinutes = resolvedAlerts.reduce((sum, alert) => {
    const created = new Date(alert.created_at)
    const resolved = new Date(alert.resolved_at)
    return sum + differenceInMinutes(resolved, created)
  }, 0)

  return Math.round(totalMinutes / resolvedAlerts.length)
}

export const calculateResponseTime = (alerts) => {
  // Tempo médio de resposta (reconhecimento)
  const acknowledgedAlerts = alerts.filter(
    (alert) => alert.status === "acknowledged" || alert.status === "resolved",
  )

  if (acknowledgedAlerts.length === 0) return 0

  // Simulação: assumindo 15-60 minutos de resposta
  return Math.round(Math.random() * 45 + 15)
}

export const getAlertsByTimeRange = (alerts, days = 7) => {
  const now = new Date()
  const startDate = subDays(now, days)

  return alerts.filter((alert) => {
    const alertDate = new Date(alert.created_at)
    return alertDate >= startDate && alertDate <= now
  })
}

export const getAlertsByMachine = (alerts) => {
  const machineMap = {}

  alerts.forEach((alert) => {
    if (!machineMap[alert.machine_name]) {
      machineMap[alert.machine_name] = {
        name: alert.machine_name,
        count: 0,
        critical: 0,
        high: 0,
        medium: 0,
        low: 0,
      }
    }
    machineMap[alert.machine_name].count++
    machineMap[alert.machine_name][alert.severity]++
  })

  return Object.values(machineMap).sort((a, b) => b.count - a.count)
}

export const getAlertTimeline = (alerts, days = 7) => {
  const timeline = []
  const now = new Date()

  for (let i = days - 1; i >= 0; i--) {
    const date = subDays(now, i)
    const dayStart = startOfDay(date)
    const dayEnd = endOfDay(date)

    const dayAlerts = alerts.filter((alert) => {
      const alertDate = new Date(alert.created_at)
      return alertDate >= dayStart && alertDate <= dayEnd
    })

    timeline.push({
      date: format(date, "dd/MM"),
      fullDate: format(date, "dd/MM/yyyy"),
      total: dayAlerts.length,
      critical: dayAlerts.filter((a) => a.severity === "critical").length,
      high: dayAlerts.filter((a) => a.severity === "high").length,
      medium: dayAlerts.filter((a) => a.severity === "medium").length,
      low: dayAlerts.filter((a) => a.severity === "low").length,
    })
  }

  return timeline
}

export const getAlertHeatmap = (alerts) => {
  // Heatmap de alertas por hora do dia
  const heatmap = Array(24)
    .fill(0)
    .map((_, hour) => ({
      hour: `${hour.toString().padStart(2, "0")}:00`,
      count: 0,
    }))

  alerts.forEach((alert) => {
    const hour = new Date(alert.created_at).getHours()
    heatmap[hour].count++
  })

  return heatmap
}

export const getRecurringAlerts = (alerts) => {
  // Identificar alertas recorrentes (mesmo tipo e máquina)
  const alertMap = {}

  alerts.forEach((alert) => {
    const key = `${alert.machine_name}-${alert.type}`
    if (!alertMap[key]) {
      alertMap[key] = {
        machine: alert.machine_name,
        type: alert.type,
        count: 0,
        lastOccurrence: alert.created_at,
        severity: alert.severity,
      }
    }
    alertMap[key].count++
    if (new Date(alert.created_at) > new Date(alertMap[key].lastOccurrence)) {
      alertMap[key].lastOccurrence = alert.created_at
    }
  })

  return Object.values(alertMap)
    .filter((item) => item.count > 1)
    .sort((a, b) => b.count - a.count)
}

export const calculateResolutionRate = (alerts) => {
  if (alerts.length === 0) return 0
  const resolved = alerts.filter((a) => a.status === "resolved").length
  return Math.round((resolved / alerts.length) * 100)
}

export const getAlertTrends = (alerts, days = 30) => {
  const recentAlerts = getAlertsByTimeRange(alerts, days)
  const previousAlerts = getAlertsByTimeRange(alerts, days * 2).filter(
    (alert) => !recentAlerts.includes(alert),
  )

  const recentCount = recentAlerts.length
  const previousCount = previousAlerts.length

  const trend = previousCount === 0 ? 0 : ((recentCount - previousCount) / previousCount) * 100

  return {
    current: recentCount,
    previous: previousCount,
    trend: Math.round(trend),
    direction: trend > 0 ? "up" : trend < 0 ? "down" : "stable",
  }
}

export const getPriorityScore = (alert) => {
  // Calcular score de prioridade baseado em múltiplos fatores
  let score = 0

  // Severidade (0-40 pontos)
  const severityScores = {
    critical: 40,
    high: 30,
    medium: 20,
    low: 10,
  }
  score += severityScores[alert.severity] || 0

  // Status (0-20 pontos)
  const statusScores = {
    active: 20,
    acknowledged: 10,
    resolved: 0,
  }
  score += statusScores[alert.status] || 0

  // Tempo desde criação (0-20 pontos)
  const hoursOld = differenceInHours(new Date(), new Date(alert.created_at))
  if (hoursOld > 24) score += 20
  else if (hoursOld > 12) score += 15
  else if (hoursOld > 6) score += 10
  else if (hoursOld > 1) score += 5

  // Diferença entre valor e threshold (0-20 pontos)
  if (alert.value !== undefined && alert.threshold !== undefined) {
    const diff = Math.abs(alert.value - alert.threshold)
    const percentage = (diff / alert.threshold) * 100
    if (percentage > 50) score += 20
    else if (percentage > 30) score += 15
    else if (percentage > 15) score += 10
    else if (percentage > 5) score += 5
  }

  return Math.min(100, score)
}
