"use client"

import { useState, useRef, useEffect } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Send, Bot, User, Lightbulb, AlertTriangle, TrendingUp, Zap, CheckCircle, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"
import { apiClient } from "@/lib/api-client"

// Componente para renderizar Markdown simples
function MarkdownContent({ content }) {
  const parts = []
  let lastIndex = 0

  // Regex para detectar padrões Markdown
  const patterns = [
    { regex: /\*\*(.+?)\*\*/g, tag: "strong" },
    { regex: /\*(.+?)\*/g, tag: "em" },
    { regex: /`(.+?)`/g, tag: "code" },
  ]

  let processedContent = content
  
  // Processar negrito
  processedContent = processedContent.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
  
  // Processar itálico
  processedContent = processedContent.replace(/\*(.+?)\*/g, "<em>$1</em>")
  
  // Processar código inline
  processedContent = processedContent.replace(/`(.+?)`/g, "<code>$1</code>")

  return (
    <div className="prose prose-invert max-w-none text-sm leading-relaxed">
      {processedContent.split("\n").map((line, idx) => {
        if (line.startsWith("- ") || line.startsWith("• ")) {
          return (
            <div key={idx} className="flex gap-2 my-1">
              <span className="text-pirelli-red">•</span>
              <span dangerouslySetInnerHTML={{ __html: line.substring(2) }} />
            </div>
          )
        }
        if (line.startsWith("# ")) {
          return (
            <h3 key={idx} className="text-lg font-bold text-white mt-3 mb-2">
              {line.substring(2)}
            </h3>
          )
        }
        if (line.startsWith("## ")) {
          return (
            <h4 key={idx} className="text-base font-semibold text-gray-200 mt-2 mb-1">
              {line.substring(3)}
            </h4>
          )
        }
        if (line.trim() === "") {
          return <div key={idx} className="h-2" />
        }
        return (
          <p key={idx} dangerouslySetInnerHTML={{ __html: line }} className="my-1" />
        )
      })}
    </div>
  )
}

// Componente para badge de severidade
function SeverityBadge({ severity }) {
  const severityConfig = {
    critical: { bg: "bg-red-900", text: "text-red-200", label: "CRÍTICO", icon: AlertTriangle },
    high: { bg: "bg-orange-900", text: "text-orange-200", label: "ALTO", icon: AlertCircle },
    medium: { bg: "bg-yellow-900", text: "text-yellow-200", label: "MÉDIO", icon: Zap },
    low: { bg: "bg-green-900", text: "text-green-200", label: "BAIXO", icon: CheckCircle },
  }

  const config = severityConfig[severity] || severityConfig.medium
  const Icon = config.icon

  return (
    <div className={cn("flex items-center gap-1 px-2 py-1 rounded text-xs font-semibold", config.bg, config.text)}>
      <Icon className="w-3 h-3" />
      {config.label}
    </div>
  )
}

export default function AIAssistantPage() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: "assistant",
      content:
        "Olá! Sou o **Assistente IA Especializado da Pirelli**, um consultor sênior em manutenção preditiva e otimização industrial.\n\nPosso ajudar você a:\n- Analisar alertas críticos em tempo real\n- Monitorar o status geral das máquinas\n- Prever necessidades de manutenção\n- Otimizar a produção e reduzir custos\n- Identificar padrões de falha\n\nComo posso ajudar?",
      timestamp: new Date(),
      suggestions: ["Análise de alertas críticos", "Status geral das máquinas", "Prever necessidade de manutenção"],
      severity: "low",
      confidence: 1.0,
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
      id: Date.now(),
      role: "user",
      content: messageText,
      timestamp: new Date(),
    }

    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setLoading(true)

    try {
      // Enviar histórico simplificado para a API
      const history = messages.slice(-10).map(m => ({
        role: m.role,
        content: m.content
      }))

      // Chamada otimizada para a API
      const response = await apiClient.request("/ai/chat", {
        method: "POST",
        body: JSON.stringify({ 
          message: messageText,
          history: history
        }),
      })

      if (response && response.content) {
        const aiResponse = {
          id: Date.now() + 1,
          role: "assistant",
          content: response.content,
          timestamp: new Date(),
          suggestions: response.suggestions || [],
          severity: response.severity || "medium",
          confidence: response.confidence || 0.8,
        }
        setMessages((prev) => [...prev, aiResponse])
      } else {
        throw new Error("Resposta inválida da IA");
      }
    } catch (error) {
      console.error("Failed to send AI message:", error)
      const errorMessage = {
        id: Date.now() + 1,
        role: "assistant",
        content: "Desculpe, ocorreu um erro ao processar sua mensagem. Tente novamente.",
        timestamp: new Date(),
        severity: "high",
        confidence: 0.5,
      }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setLoading(false)
    }
  }

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="max-w-6xl mx-auto space-y-4">
          {/* Header */}
          <div className="flex items-center gap-4 mb-6">
            <div className="p-4 bg-gradient-to-br from-pirelli-red to-red-700 rounded-lg shadow-lg">
              <Bot className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-white">Assistente IA Pirelli</h1>
              <p className="text-gray-400 text-sm">Análise inteligente e otimização de produção industrial</p>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card className="bg-gradient-to-br from-gray-900 to-gray-800 border-gray-700 hover:border-gray-600 transition-all">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-yellow-500/20 rounded-lg">
                    <Lightbulb className="w-6 h-6 text-yellow-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-white">47</p>
                    <p className="text-xs text-gray-400">Insights Gerados</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-gray-900 to-gray-800 border-gray-700 hover:border-gray-600 transition-all">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-red-500/20 rounded-lg">
                    <AlertTriangle className="w-6 h-6 text-red-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-white">12</p>
                    <p className="text-xs text-gray-400">Problemas Prevenidos</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-br from-gray-900 to-gray-800 border-gray-700 hover:border-gray-600 transition-all">
              <CardContent className="pt-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-green-500/20 rounded-lg">
                    <TrendingUp className="w-6 h-6 text-green-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-white">+18%</p>
                    <p className="text-xs text-gray-400">Eficiência Aumentada</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Chat Container */}
          <Card className="bg-gray-900 border-gray-800 shadow-xl">
            <CardHeader className="border-b border-gray-800">
              <CardTitle className="text-white flex items-center gap-2">
                <Zap className="w-5 h-5 text-pirelli-red" />
                Conversa com IA
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="space-y-4 h-[600px] overflow-y-auto p-4 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-gray-900">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={cn("flex gap-3 animate-fadeIn", message.role === "user" ? "justify-end" : "justify-start")}
                  >
                    {message.role === "assistant" && (
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-pirelli-red to-red-700 flex items-center justify-center shadow-lg">
                        <Bot className="w-5 h-5 text-white" />
                      </div>
                    )}
                    <div
                      className={cn(
                        "max-w-[75%] rounded-lg p-4 shadow-md transition-all",
                        message.role === "user" 
                          ? "bg-gradient-to-br from-pirelli-red to-red-700 text-white" 
                          : "bg-gray-800 text-gray-100 border border-gray-700"
                      )}
                    >
                      <div className="text-sm leading-relaxed">
                        <MarkdownContent content={message.content} />
                      </div>
                      
                      {/* Severity Badge */}
                      {message.role === "assistant" && message.severity && (
                        <div className="mt-3 flex items-center gap-2">
                          <SeverityBadge severity={message.severity} />
                          {message.confidence && (
                            <span className="text-xs text-gray-400">
                              Confiança: {(message.confidence * 100).toFixed(0)}%
                            </span>
                          )}
                        </div>
                      )}

                      {/* Suggestions */}
                      {message.suggestions && message.suggestions.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-3">
                          {message.suggestions.map((suggestion, idx) => (
                            <Badge
                              key={idx}
                              variant="outline"
                              className="cursor-pointer hover:bg-gray-700 hover:text-white text-xs transition-all bg-gray-700/50 text-gray-300 border-gray-600"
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
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center shadow-lg">
                        <User className="w-5 h-5 text-white" />
                      </div>
                    )}
                  </div>
                ))}
                {loading && (
                  <div className="flex gap-3 animate-fadeIn">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-pirelli-red to-red-700 flex items-center justify-center shadow-lg">
                      <Bot className="w-5 h-5 text-white" />
                    </div>
                    <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
                      <div className="flex gap-2">
                        <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" />
                        <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-100" />
                        <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-200" />
                      </div>
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              <div className="border-t border-gray-800 p-4 bg-gray-800/50">
                <div className="flex gap-2">
                  <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSend()}
                    placeholder="Digite sua pergunta ou comando..."
                    className="bg-gray-700 border-gray-600 text-white placeholder-gray-500 focus:border-pirelli-red focus:ring-pirelli-red/50"
                    disabled={loading}
                  />
                  <Button
                    onClick={() => handleSend()}
                    disabled={loading || !input.trim()}
                    className="bg-gradient-to-r from-pirelli-red to-red-700 hover:from-red-700 hover:to-red-800 text-white font-semibold transition-all shadow-lg disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
