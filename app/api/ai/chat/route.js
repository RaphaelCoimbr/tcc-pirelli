import { NextRequest, NextResponse } from "next/server"

export async function POST(request) {
  try {
    const { message } = await request.json()

    // Simular processamento da IA
    await new Promise((resolve) => setTimeout(resolve, 1000))

    const response = generateAIResponse(message)

    return NextResponse.json(response)
  } catch (error) {
    return NextResponse.json({ error: "Failed to process message" }, { status: 500 })
  }
}

function generateAIResponse(userInput) {
  const input_lower = userInput.toLowerCase()

  if (input_lower.includes("alerta") || input_lower.includes("crítico")) {
    return {
      content:
        "📊 **Análise de Alertas Críticos:**\n\n• **Extrusora 05** - Temperatura 15°C acima do normal (85°C)\n• **Prensa 07** - Vibração excessiva detectada (8.2 mm/s)\n\n**Recomendações:**\n1. Reduzir velocidade da Extrusora 05 em 20%\n2. Agendar inspeção imediata da Prensa 07\n3. Notificar equipe de manutenção",
      suggestions: ["Criar ordem de manutenção", "Ver histórico da máquina", "Enviar mensagem para elétrica"],
    }
  }

  if (input_lower.includes("status") || input_lower.includes("máquina")) {
    return {
      content:
        "📈 **Status Geral das Máquinas:**\n\n✅ Online: 9 máquinas (75%)\n⚠️ Em Alerta: 3 máquinas (25%)\n🔧 Manutenção: 2 máquinas\n❌ Offline: 1 máquina\n\n**Eficiência Média: 87%**\n\nAs máquinas com melhor performance são Extrusora 01 e Prensa 02.",
      suggestions: ["Ver detalhes das máquinas", "Análise de eficiência", "Exportar relatório"],
    }
  }

  if (input_lower.includes("manutenção") || input_lower.includes("prever")) {
    return {
      content:
        "🔮 **Previsão de Manutenção:**\n\nBaseado na análise de dados históricos:\n\n• **Misturador 03** - Necessitará manutenção em ~7 dias (vibração aumentando)\n• **Extrusora 04** - Verificar rolamentos em 14 dias\n• **Prensa 06** - Substituição de filtros recomendada\n\n**Impacto estimado:** Redução de 30% em paradas não programadas",
      suggestions: ["Agendar manutenções", "Ver histórico de falhas", "Calcular custos"],
    }
  }

  if (input_lower.includes("otimizar") || input_lower.includes("produção")) {
    return {
      content:
        "⚡ **Otimização de Produção:**\n\n**Ajustes Recomendados:**\n1. Aumentar velocidade da Extrusora 01 em 8% (sem risco)\n2. Redistribuir carga entre Prensas 2 e 3\n3. Reduzir tempo de ciclo do Misturador 03\n\n**Ganho Esperado:** +12% na produtividade",
      suggestions: ["Aplicar otimizações", "Simular impacto", "Ver métricas"],
    }
  }

  return {
    content:
      "Entendi sua solicitação. Posso ajudar com:\n\n• 📊 Análise de dados e alertas\n• 🔍 Diagnóstico de problemas\n• 📈 Otimização de processos\n• 🔮 Previsão de manutenções\n• 📝 Geração de relatórios\n\nO que você gostaria de fazer?",
    suggestions: ["Analisar alertas", "Status das máquinas", "Prever manutenção"],
  }
}
