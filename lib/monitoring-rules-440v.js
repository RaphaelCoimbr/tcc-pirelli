/**
 * Motor de Monitoramento para Máquinas em 440V
 * Implementa todas as regras de tensão, corrente, alertas combinados e cálculo de potência
 * 
 * TENSÃO (440V):
 * - Normal: 420–460V
 * - Alerta: <380V ou >480V
 * 
 * CORRENTE:
 * - Normal: 25–80A
 * - Baixa: <25A
 * - Alta: >80A
 * - Crítico: <15A ou >100A
 * 
 * POTÊNCIA: √3 × V × I × 0.92
 */

// Limites de operação para 440V
export const LIMITS_440V = {
  voltage: {
    normal: { min: 420, max: 460 },
    alert: { min: 380, max: 480 },
    critical_low: 380,
    critical_high: 480,
  },
  current: {
    normal: { min: 25, max: 80 },
    low: 25,
    high: 80,
    critical_low: 15,
    critical_high: 100,
  },
  power: {
    normal: { min: 14, max: 60 }, // kW aproximado para 440V
  },
}

/**
 * Calcula a potência trifásica em kW
 * Fórmula: P = √3 × V × I × FP
 * FP (Fator de Potência) = 0.92
 */
export function calculatePower(voltage, current) {
  const SQRT3 = 1.732
  const POWER_FACTOR = 0.92
  const power = (SQRT3 * voltage * current * POWER_FACTOR) / 1000
  return parseFloat(power.toFixed(2))
}

/**
 * Classifica o status da tensão
 */
export function classifyVoltageStatus(voltage) {
  if (voltage >= LIMITS_440V.voltage.normal.min && voltage <= LIMITS_440V.voltage.normal.max) {
    return { status: 'normal', severity: 'none', color: 'green' }
  } else if (voltage >= LIMITS_440V.voltage.alert.min && voltage <= LIMITS_440V.voltage.alert.max) {
    return { status: 'alert', severity: 'warning', color: 'yellow' }
  } else {
    return { status: 'critical', severity: 'critical', color: 'red' }
  }
}

/**
 * Classifica o status da corrente
 */
export function classifyCurrentStatus(current) {
  if (current >= LIMITS_440V.current.critical_low && current <= LIMITS_440V.current.critical_high) {
    if (current < LIMITS_440V.current.low) {
      return { status: 'low', severity: 'warning', color: 'yellow', label: 'Baixa Carga' }
    } else if (current >= LIMITS_440V.current.normal.min && current <= LIMITS_440V.current.normal.max) {
      return { status: 'normal', severity: 'none', color: 'green', label: 'Normal' }
    } else if (current > LIMITS_440V.current.normal.max && current <= LIMITS_440V.current.high) {
      return { status: 'high', severity: 'warning', color: 'yellow', label: 'Sobrecarga Leve' }
    } else {
      return { status: 'critical', severity: 'critical', color: 'red', label: 'Sobrecarga Crítica' }
    }
  } else {
    return { status: 'critical', severity: 'critical', color: 'red', label: 'Falha / Máquina Parada' }
  }
}

/**
 * Avalia alertas combinados (Tensão + Corrente)
 * Retorna array de alertas com prioridades
 */
export function evaluateCombinedAlerts(voltage, current) {
  const alerts = []
  const voltageStatus = classifyVoltageStatus(voltage)
  const currentStatus = classifyCurrentStatus(current)

  // Regra 1: Máquina desligada (Tensão baixa + Corrente muito baixa)
  if (voltage < LIMITS_440V.voltage.critical_low && current < LIMITS_440V.current.critical_low) {
    alerts.push({
      type: 'MACHINE_OFF',
      severity: 'info',
      message: `Máquina desligada ou desconectada (V: ${voltage}V, I: ${current}A)`,
      color: 'gray',
    })
    return alerts
  }

  // Regra 2: Queda de energia (Tensão crítica baixa)
  if (voltage < LIMITS_440V.voltage.critical_low) {
    alerts.push({
      type: 'POWER_FAILURE',
      severity: 'critical',
      message: `⚠️ QUEDA DE ENERGIA: Tensão crítica (${voltage}V < 380V) - Risco de parada total`,
      color: 'red',
    })
  }

  // Regra 3: Sobretensão (Tensão crítica alta)
  if (voltage > LIMITS_440V.voltage.critical_high) {
    alerts.push({
      type: 'OVERVOLTAGE',
      severity: 'critical',
      message: `⚠️ SOBRETENSÃO: Tensão crítica (${voltage}V > 480V) - Risco de danos aos componentes`,
      color: 'red',
    })
  }

  // Regra 4: Oscilação de tensão (Alerta)
  if (
    (voltage >= LIMITS_440V.voltage.alert.min && voltage < LIMITS_440V.voltage.normal.min) ||
    (voltage > LIMITS_440V.voltage.normal.max && voltage <= LIMITS_440V.voltage.alert.max)
  ) {
    alerts.push({
      type: 'VOLTAGE_ALERT',
      severity: 'warning',
      message: `⚠️ Oscilação de Tensão: ${voltage}V (fora da faixa normal 420-460V)`,
      color: 'yellow',
    })
  }

  // Regra 5: Corrente muito baixa (Máquina parada ou falha)
  if (current < LIMITS_440V.current.critical_low) {
    alerts.push({
      type: 'MACHINE_STOPPED',
      severity: 'warning',
      message: `⚠️ Máquina parada ou falha: Corrente muito baixa (${current}A < 15A)`,
      color: 'yellow',
    })
  }

  // Regra 6: Baixa carga
  if (current >= LIMITS_440V.current.critical_low && current < LIMITS_440V.current.low) {
    alerts.push({
      type: 'LOW_LOAD',
      severity: 'info',
      message: `ℹ️ Baixa carga detectada: ${current}A (15-25A)`,
      color: 'blue',
    })
  }

  // Regra 7: Sobrecarga crítica (Corrente muito alta)
  if (current > LIMITS_440V.current.critical_high) {
    alerts.push({
      type: 'CRITICAL_OVERLOAD',
      severity: 'critical',
      message: `🔴 SOBRECARGA CRÍTICA: Corrente ${current}A > 100A - Risco iminente de falha!`,
      color: 'red',
    })
  }

  // Regra 8: Sobrecarga leve (Corrente alta)
  if (current > LIMITS_440V.current.normal.max && current <= LIMITS_440V.current.critical_high) {
    alerts.push({
      type: 'OVERLOAD',
      severity: 'warning',
      message: `⚠️ Sobrecarga leve: Corrente ${current}A (80-100A)`,
      color: 'yellow',
    })
  }

  return alerts
}

/**
 * Gera diagnóstico completo da máquina
 */
export function generateDiagnosis(voltage, current, temperature = null, vibration = null) {
  const power = calculatePower(voltage, current)
  const voltageStatus = classifyVoltageStatus(voltage)
  const currentStatus = classifyCurrentStatus(current)
  const combinedAlerts = evaluateCombinedAlerts(voltage, current)

  // Determinar status geral da máquina
  let overallStatus = 'normal'
  let overallSeverity = 'none'
  let overallColor = 'green'

  if (combinedAlerts.some(a => a.severity === 'critical')) {
    overallStatus = 'critical'
    overallSeverity = 'critical'
    overallColor = 'red'
  } else if (combinedAlerts.some(a => a.severity === 'warning')) {
    overallStatus = 'warning'
    overallSeverity = 'warning'
    overallColor = 'yellow'
  } else if (combinedAlerts.some(a => a.severity === 'info')) {
    overallStatus = 'info'
    overallSeverity = 'info'
    overallColor = 'blue'
  }

  // Se máquina está desligada, marcar como offline
  if (voltage < LIMITS_440V.voltage.critical_low && current < LIMITS_440V.current.critical_low) {
    overallStatus = 'offline'
    overallColor = 'gray'
  }

  return {
    timestamp: new Date().toISOString(),
    voltage: {
      value: voltage,
      status: voltageStatus.status,
      severity: voltageStatus.severity,
      color: voltageStatus.color,
      normal_range: `${LIMITS_440V.voltage.normal.min}-${LIMITS_440V.voltage.normal.max}V`,
    },
    current: {
      value: current,
      status: currentStatus.status,
      severity: currentStatus.severity,
      color: currentStatus.color,
      label: currentStatus.label,
      normal_range: `${LIMITS_440V.current.normal.min}-${LIMITS_440V.current.normal.max}A`,
    },
    power: {
      value: power,
      unit: 'kW',
      formula: '√3 × V × I × 0.92',
    },
    alerts: combinedAlerts,
    overall: {
      status: overallStatus,
      severity: overallSeverity,
      color: overallColor,
    },
    temperature: temperature ? { value: temperature } : null,
    vibration: vibration ? { value: vibration } : null,
  }
}

/**
 * Retorna a cor CSS/Tailwind baseada no status
 */
export function getColorClass(color, type = 'bg') {
  const colorMap = {
    green: { bg: 'bg-green-900/30', text: 'text-green-400', border: 'border-green-500' },
    yellow: { bg: 'bg-yellow-900/30', text: 'text-yellow-400', border: 'border-yellow-500' },
    red: { bg: 'bg-red-900/30', text: 'text-red-400', border: 'border-red-500' },
    blue: { bg: 'bg-blue-900/30', text: 'text-blue-400', border: 'border-blue-500' },
    gray: { bg: 'bg-gray-900/30', text: 'text-gray-400', border: 'border-gray-500' },
  }
  return colorMap[color]?.[type] || colorMap.gray[type]
}

/**
 * Retorna ícone apropriado baseado no status
 */
export function getStatusIcon(status) {
  const iconMap = {
    normal: '✓',
    warning: '⚠️',
    critical: '🔴',
    info: 'ℹ️',
    offline: '⊘',
    low: '↓',
    high: '↑',
  }
  return iconMap[status] || '•'
}
