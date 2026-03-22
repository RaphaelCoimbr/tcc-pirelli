"use client"

import { useState, useRef, useEffect } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Send, Bot, User, Lightbulb, AlertTriangle, TrendingUp } from "lucide-react"
import { cn } from "@/lib/utils"
import { apiClient } from "@/lib/api-client"

export default function AIAssistantPage() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: "assistant",
      content:
        "Olá! Sou o assistente IA da Pirelli. Posso ajudar você a monitorar máquinas, analisar alertas, prever manutenções e otimizar a produção. Como posso ajudar?",
      timestamp: new Date(),
      suggestions: ["Análise de alertas críticos", "Status geral das máquinas", "Prever necessidade de manutenção"],
    },
  ])
  const [input, setInput] = useState("")
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSend = async (text) => {
    const messageText = text || input
    if (!messageText.trim() || loading) return

    const userMessage = {
      id: messages.length + 1,
      role: "user",
      content: messageText,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setLoading(true)

    try {
      const response = await apiClient.sendAIMessage(messageText)
      const aiResponse = {
        id: messages.length + 2,
        role: "assistant",
        content: response.content,
        timestamp: new Date(),
        suggestions: response.suggestions,
      }
      setMessages((prev) => [...prev, aiResponse])
    } catch (error) {
      console.error("Failed to send AI message:", error)
      const errorMessage = {
        id: messages.length + 2,
        role: "assistant",
        content: "Desculpe, ocorreu um erro ao processar sua mensagem. Tente novamente.",
        timestamp: new Date(),
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setLoading(false)
    }
  }

  const generateAIResponse = (userInput)=> {
    const input_lower = userInput.toLowerCase()

    if (input_lower.includes("alerta") || input_lower.includes("crítico")) {
      return {
        id: messages.length + 2,
        role: "assistant",
        content:
          "📊 **Análise de Alertas Críticos:**\n\n• **Extrusora 05** - Temperatura 15°C acima do normal (85°C)\n• **Prensa 07** - Vibração excessiva detectada (8.2 mm/s)\n\n**Recomendações:**\n1. Reduzir velocidade da Extrusora 05 em 20%\n2. Agendar inspeção imediata da Prensa 07\n3. Notificar equipe de manutenção",
        timestamp: new Date(),
        suggestions: ["Criar ordem de manutenção", "Ver histórico da máquina", "Enviar mensagem para elétrica"],
      }
    }

    if (input_lower.includes("status") || input_lower.includes("máquina")) {
      return {
        id: messages.length + 2,
        role: "assistant",
        content:
          "📈 **Status Geral das Máquinas:**\n\n✅ Online: 9 máquinas (75%)\n⚠️ Em Alerta: 3 máquinas (25%)\n🔧 Manutenção: 2 máquinas\n❌ Offline: 1 máquina\n\n**Eficiência Média: 87%**\n\nAs máquinas com melhor performance são Extrusora 01 e Prensa 02.",
        timestamp: new Date(),
        suggestions: ["Ver detalhes das máquinas", "Análise de eficiência", "Exportar relatório"],
      }
    }

    if (input_lower.includes("manutenção") || input_lower.includes("prever")) {
      return {
        id: messages.length + 2,
        role: "assistant",
        content:
          "🔮 **Previsão de Manutenção:**\n\nBaseado na análise de dados históricos:\n\n• **Misturador 03** - Necessitará manutenção em ~7 dias (vibração aumentando)\n• **Extrusora 04** - Verificar rolamentos em 14 dias\n• **Prensa 06** - Substituição de filtros recomendada\n\n**Impacto estimado:** Redução de 30% em paradas não programadas",
        timestamp: new Date(),
        suggestions: ["Agendar manutenções", "Ver histórico de falhas", "Calcular custos"],
      }
    }

    if (input_lower.includes("otimizar") || input_lower.includes("produção")) {
      return {
        id: messages.length + 2,
        role: "assistant",
        content:
          "⚡ **Otimização de Produção:**\n\n**Ajustes Recomendados:**\n1. Aumentar velocidade da Extrusora 01 em 8% (sem risco)\n2. Redistribuir carga entre Prensas 2 e 3\n3. Reduzir tempo de ciclo do Misturador 03\n\n**Ganho Esperado:** +12% na produtividade",
        timestamp: new Date(),
        suggestions: ["Aplicar otimizações", "Simular impacto", "Ver métricas"],
      }
    }

    return {
      id: messages.length + 2,
      role: "assistant",
      content:
        "Entendi sua solicitação. Posso ajudar com:\n\n• 📊 Análise de dados e alertas\n• 🔍 Diagnóstico de problemas\n• 📈 Otimização de processos\n• 🔮 Previsão de manutenções\n• 📝 Geração de relatórios\n\nO que você gostaria de fazer?",
      timestamp: new Date(),
      suggestions: ["Analisar alertas", "Status das máquinas", "Prever manutenção"],
    }
  }

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="max-w-5xl mx-auto space-y-4">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-pirelli-red rounded-lg">
              <Bot className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Assistente IA Pirelli</h1>
              <p className="text-gray-400 text-sm">Análise inteligente e otimização de produção</p>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <Lightbulb className="w-8 h-8 text-yellow-500" />
                  <div>
                    <p className="text-2xl font-bold text-white">47</p>
                    <p className="text-sm text-gray-400">Insights Gerados</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-8 h-8 text-orange-500" />
                  <div>
                    <p className="text-2xl font-bold text-white">12</p>
                    <p className="text-sm text-gray-400">Problemas Prevenidos</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <TrendingUp className="w-8 h-8 text-green-500" />
                  <div>
                    <p className="text-2xl font-bold text-white">+18%</p>
                    <p className="text-sm text-gray-400">Eficiência Aumentada</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Chat Container */}
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white">Conversa com IA</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 h-[500px] overflow-y-auto mb-4 pr-2">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={cn("flex gap-3", message.role === "user" ? "justify-end" : "justify-start")}
                  >
                    {message.role === "assistant" && (
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-pirelli-red flex items-center justify-center">
                        <Bot className="w-5 h-5 text-white" />
                      </div>
                    )}
                    <div
                      className={cn(
                        "max-w-[70%] rounded-lg p-4",
                        message.role === "user" ? "bg-pirelli-red text-white" : "bg-gray-800 text-gray-100",
                      )}
                    >
                      <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                      {message.suggestions && (
                        <div className="flex flex-wrap gap-2 mt-3">
                          {message.suggestions.map((suggestion, idx) => (
                            <Badge
                              key={idx}
                              variant="outline"
                              className="cursor-pointer hover:bg-gray-700 text-xs"
                              onClick={() => handleSend(suggestion)}
                            >
                              {suggestion}
                            </Badge>
                          ))}
                        </div>
                      )}
                      <p className="text-xs text-gray-500 mt-2">
                        {message.timestamp.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                      </p>
                    </div>
                    {message.role === "user" && (
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center">
                        <User className="w-5 h-5 text-white" />
                      </div>
                    )}
                  </div>
                ))}
                {loading && (
                  <div className="flex gap-3">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-pirelli-red flex items-center justify-center">
                      <Bot className="w-5 h-5 text-white" />
                    </div>
                    <div className="bg-gray-800 rounded-lg p-4">
                      <div className="flex gap-1">
                        <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" />
                        <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-100" />
                        <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-200" />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="flex gap-2">
                <Input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSend()}
                  placeholder="Digite sua pergunta..."
                  className="bg-gray-800 border-gray-700 text-white"
                  disabled={loading}
                />
                <Button
                  onClick={() => handleSend()}
                  disabled={loading || !input.trim()}
                  className="bg-pirelli-red hover:bg-pirelli-red/90"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
