import { NextRequest, NextResponse } from "next/server"
import fs from "fs"
import path from "path"
import { OpenAI } from "openai"

const client = new OpenAI()

// Cache em memória para dados do sistema
let systemDataCache = null
let cacheTimestamp = 0
const CACHE_DURATION = 30000 // 30 segundos

/**
 * Lê dados do sistema com cache
 * Reduz I/O ao reutilizar dados recentes
 */
function getSystemData() {
  try {
    const now = Date.now()
    
    // Retorna cache se ainda válido
    if (systemDataCache && (now - cacheTimestamp) < CACHE_DURATION) {
      return systemDataCache
    }

    const dbPath = path.join(process.cwd(), "lib", "db-mock.json")
    const alertsPath = path.join(process.cwd(), "lib", "alerts-db.json")
    const maintenancePath = path.join(process.cwd(), "lib", "maintenance-db.json")

    // Leitura síncrona otimizada
    const machines = JSON.parse(fs.readFileSync(dbPath, "utf8"))
    const alerts = JSON.parse(fs.readFileSync(alertsPath, "utf8"))
    const maintenance = JSON.parse(fs.readFileSync(maintenancePath, "utf8"))

    // Processamento eficiente dos dados
    const statusCounts = machines.reduce((acc, m) => {
      acc[m.status] = (acc[m.status] || 0) + 1
      return acc
    }, {})

    const activeAlerts = alerts.filter(a => a.status === "active")
    const criticalAlerts = activeAlerts.filter(a => a.severity === "critical")

    systemDataCache = {
      summary: {
        total_machines: machines.length,
        online: statusCounts.online || 0,
        alert: statusCounts.alert || 0,
        maintenance: statusCounts.maintenance || 0,
        offline: machines.length - (statusCounts.online || 0) - (statusCounts.alert || 0) - (statusCounts.maintenance || 0),
        active_alerts_count: activeAlerts.length,
        critical_alerts_count: criticalAlerts.length
      },
      top_critical_alerts: criticalAlerts.slice(0, 3).map(a => ({
        machine: a.machine_name,
        type: a.type,
        message: a.message.substring(0, 100) // Limita tamanho da mensagem
      })),
      recent_maintenance: maintenance.slice(-3).map(t => ({
        machine: t.machine_name,
        status: t.status,
        description: t.description.substring(0, 80)
      }))
    }

    cacheTimestamp = now
    return systemDataCache
  } catch (error) {
    console.error("Error reading system data:", error)
    return { error: "Falha ao ler dados do sistema" }
  }
}

/**
 * Cria um prompt otimizado e conciso
 */
function createOptimizedPrompt(systemData) {
  return `Você é o Assistente IA da Pirelli, especialista em monitoramento industrial.

ESTADO DO SISTEMA:
- Máquinas: ${systemData.summary.total_machines} (${systemData.summary.online} online, ${systemData.summary.alert} em alerta, ${systemData.summary.maintenance} em manutenção)
- Alertas ativos: ${systemData.summary.active_alerts_count} (${systemData.summary.critical_alerts_count} críticos)

ALERTAS CRÍTICOS:
${systemData.top_critical_alerts.map(a => `- ${a.machine}: ${a.type}`).join('\n') || 'Nenhum alerta crítico'}

INSTRUÇÕES:
1. Responda de forma técnica e concisa
2. Use Markdown para formatação
3. Priorize alertas críticos
4. Sugira ações práticas
5. Responda em Português Brasileiro

Retorne SEMPRE um JSON válido com "content" e "suggestions".`
}

export async function POST(request) {
  try {
    const body = await request.json()
    const { message, history = [] } = body

    if (!message || typeof message !== 'string') {
      return NextResponse.json(
        { error: "Mensagem inválida" },
        { status: 400 }
      )
    }

    const systemData = getSystemData()

    if (systemData.error) {
      return NextResponse.json(
        { content: "Desculpe, não consegui acessar os dados do sistema.", suggestions: [] },
        { status: 500 }
      )
    }

    const systemPrompt = createOptimizedPrompt(systemData)

    // Limita histórico para reduzir tamanho do contexto
    const limitedHistory = history.slice(-5).map(msg => ({
      role: msg.role === "assistant" ? "assistant" : "user",
      content: msg.content.substring(0, 500) // Limita tamanho de cada mensagem
    }))

    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        ...limitedHistory,
        { role: "user", content: message.substring(0, 1000) }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
      max_tokens: 500 // Limita tamanho da resposta
    })

    const aiResult = JSON.parse(response.choices[0].message.content)

    return NextResponse.json({
      content: aiResult.content || "Resposta gerada",
      suggestions: (aiResult.suggestions || []).slice(0, 3) // Limita sugestões
    })
  } catch (error) {
    console.error("AI Chat Error:", error)
    return NextResponse.json(
      {
        content: "Desculpe, estou com dificuldades. Tente novamente em instantes.",
        suggestions: ["Tentar novamente", "Ver status das máquinas"]
      },
      { status: 500 }
    )
  }
}
