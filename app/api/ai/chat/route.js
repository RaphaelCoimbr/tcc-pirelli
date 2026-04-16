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
    const highAlerts = activeAlerts.filter(a => a.severity === "high")

    systemDataCache = {
      summary: {
        total_machines: machines.length,
        online: statusCounts.online || 0,
        alert: statusCounts.alert || 0,
        maintenance: statusCounts.maintenance || 0,
        offline: machines.length - (statusCounts.online || 0) - (statusCounts.alert || 0) - (statusCounts.maintenance || 0),
        active_alerts_count: activeAlerts.length,
        critical_alerts_count: criticalAlerts.length,
        high_alerts_count: highAlerts.length
      },
      top_critical_alerts: criticalAlerts.slice(0, 5).map(a => ({
        machine: a.machine_name,
        type: a.type,
        message: a.message.substring(0, 150),
        value: a.value,
        threshold: a.threshold,
        severity: a.severity
      })),
      recent_maintenance: maintenance.slice(-5).map(t => ({
        machine: t.machine_name,
        status: t.status,
        description: t.description.substring(0, 100),
        date: t.date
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
 * Cria um prompt otimizado e preciso para análise industrial
 */
function createOptimizedPrompt(systemData) {
  const systemPrompt = `Você é o **Assistente IA Especializado da Pirelli**, um consultor sênior em manutenção preditiva e otimização industrial com 20+ anos de experiência.

## CONTEXTO OPERACIONAL ATUAL:

**Frota de Máquinas:**
- Total: ${systemData.summary.total_machines} equipamentos
- Online: ${systemData.summary.online} (${((systemData.summary.online/systemData.summary.total_machines)*100).toFixed(1)}%)
- Em Alerta: ${systemData.summary.alert}
- Em Manutenção: ${systemData.summary.maintenance}
- Offline: ${systemData.summary.offline}

**Situação de Alertas:**
- Alertas Ativos: ${systemData.summary.active_alerts_count}
- Críticos: ${systemData.summary.critical_alerts_count} ⚠️
- Altos: ${systemData.summary.high_alerts_count}

**Alertas Críticos Prioritários:**
${systemData.top_critical_alerts.length > 0 ? systemData.top_critical_alerts.map((a, i) => `${i+1}. **${a.machine}** - ${a.type}
   └─ ${a.message}
   └─ Valor: ${a.value} | Limite: ${a.threshold}`).join('\n\n') : 'Nenhum alerta crítico no momento'}

**Manutenções Recentes:**
${systemData.recent_maintenance.length > 0 ? systemData.recent_maintenance.map((m, i) => `${i+1}. **${m.machine}** [${m.status.toUpperCase()}]
   └─ ${m.description}`).join('\n\n') : 'Sem registros recentes'}

## DIRETRIZES DE RESPOSTA:

1. **Análise Técnica Profunda**: Forneça diagnósticos detalhados com base em dados reais
2. **Recomendações Acionáveis**: Sempre sugira 2-3 ações práticas e imediatas
3. **Priorização de Risco**: Classifique problemas por severidade (CRÍTICO > ALTO > MÉDIO > BAIXO)
4. **Formatação Clara**: Use Markdown com:
   - **Negrito** para termos importantes
   - Listas com • para pontos-chave
   - Tabelas para comparações
   - Blocos de código para valores técnicos
5. **Contexto Histórico**: Relacione alertas atuais com padrões históricos
6. **Idioma**: Português Brasileiro técnico e profissional

## FORMATO DE RESPOSTA OBRIGATÓRIO:

Retorne SEMPRE um JSON válido com esta estrutura:
{
  "content": "Sua análise detalhada aqui com Markdown",
  "suggestions": ["Ação 1", "Ação 2", "Ação 3"],
  "severity": "critical|high|medium|low",
  "confidence": 0.85
}

## REGRAS IMPORTANTES:

- Seja específico: cite máquinas, valores e limiares
- Seja honesto: indique quando faltam dados
- Seja proativo: antecipe problemas futuros
- Seja conciso: máximo 500 tokens de resposta
- Sempre valide seu JSON antes de responder`;

  return systemPrompt;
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
        { 
          content: "Desculpe, não consegui acessar os dados do sistema.", 
          suggestions: [],
          severity: "high",
          confidence: 0.3
        },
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
      model: "gpt-4.1-mini",
      messages: [
        { role: "system", content: systemPrompt },
        ...limitedHistory,
        { role: "user", content: message.substring(0, 1000) }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
      max_tokens: 800 // Aumentado para melhor qualidade
    })

    let aiResult
    try {
      aiResult = JSON.parse(response.choices[0].message.content)
    } catch (parseError) {
      console.error("JSON Parse Error:", parseError, "Content:", response.choices[0].message.content)
      // Se não conseguir fazer parse, retorna a resposta como texto
      return NextResponse.json({
        content: response.choices[0].message.content || "Resposta gerada",
        suggestions: ["Tentar novamente", "Ver alertas", "Status das máquinas"],
        severity: "medium",
        confidence: 0.6
      })
    }

    return NextResponse.json({
      content: aiResult.content || "Resposta gerada",
      suggestions: (aiResult.suggestions || []).slice(0, 3),
      severity: aiResult.severity || "medium",
      confidence: aiResult.confidence || 0.8
    })
  } catch (error) {
    console.error("AI Chat Error:", error)
    return NextResponse.json(
      {
        content: "Desculpe, estou com dificuldades. Tente novamente em instantes.",
        suggestions: ["Tentar novamente", "Ver status das máquinas"],
        severity: "high",
        confidence: 0.4
      },
      { status: 500 }
    )
  }
}
