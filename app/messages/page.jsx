"use client"

import { useState, useRef, useEffect } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Send, MessageSquare, Clock, CheckCheck, Zap } from "lucide-react"
import { cn } from "@/lib/utils"
import { apiClient } from "@/lib/api-client"

export default function MessagesPage() {
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState("")
  const [isUrgent, setIsUrgent] = useState(false)
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const messagesEndRef = useRef(null)

  useEffect(() => {
    loadMessages()
    // Polling mais frequente para simular tempo real
    const interval = setInterval(loadMessages, 3000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const loadMessages = async () => {
    try {
      const data = await apiClient.getMessages()
      setMessages(data)
    } catch (error) {
      console.error("Failed to load messages:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleSendMessage = async () => {
    if (!newMessage.trim() || sending) return

    setSending(true)
    try {
      const sentMessage = await apiClient.sendMessage(newMessage, isUrgent)
      setMessages((prev) => [...prev, sentMessage])
      setNewMessage("")
      setIsUrgent(false)

      // Recarregar após um pequeno delay para pegar a resposta automática
      setTimeout(loadMessages, 3500)
    } catch (error) {
      console.error("Failed to send message:", error)
    } finally {
      setSending(false)
    }
  }

  const unreadCount = messages.filter((m) => !m.read && m.recipient === "Você").length
  const urgentCount = messages.filter((m) => m.urgent && !m.read).length

  if (loading && messages.length === 0) {
    return (
      <ProtectedRoute>
        <DashboardLayout>
          <div className="flex items-center justify-center h-[60vh]">
            <div className="text-white animate-pulse">Carregando mensagens...</div>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    )
  }

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="max-w-5xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-pirelli-red rounded-lg">
                <MessageSquare className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Mensagens - Equipe Elétrica</h1>
                <p className="text-gray-400 text-sm">Comunicação rápida com a equipe de manutenção</p>
              </div>
            </div>
            <div className="flex gap-2">
              {unreadCount > 0 && (
                <Badge variant="outline" className="bg-blue-900/30 text-blue-400 border-blue-900">
                  {unreadCount} não lidas
                </Badge>
              )}
              {urgentCount > 0 && (
                <Badge variant="outline" className="bg-red-900/30 text-red-400 border-red-900">
                  {urgentCount} urgentes
                </Badge>
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <MessageSquare className="w-8 h-8 text-blue-500" />
                  <div>
                    <p className="text-2xl font-bold text-white">{messages.length}</p>
                    <p className="text-sm text-gray-400">Total de Mensagens</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <Clock className="w-8 h-8 text-yellow-500" />
                  <div>
                    <p className="text-2xl font-bold text-white">~30 seg</p>
                    <p className="text-sm text-gray-400">Tempo Médio de Resposta</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <CheckCheck className="w-8 h-8 text-green-500" />
                  <div>
                    <p className="text-2xl font-bold text-white">100%</p>
                    <p className="text-sm text-gray-400">Taxa de Resposta</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Messages Container */}
          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <CardTitle className="text-white">Conversa com Elétrica</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4 h-[400px] overflow-y-auto mb-4 pr-2 scrollbar-thin scrollbar-thumb-gray-700">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={cn(
                      "p-4 rounded-lg border transition-all duration-300",
                      message.sender === "Você"
                        ? "bg-pirelli-red/10 border-pirelli-red/30 ml-8"
                        : "bg-gray-800 border-gray-700 mr-8",
                    )}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-white text-sm">{message.sender}</p>
                        {message.urgent && (
                          <Badge variant="outline" className="bg-red-900/30 text-red-400 border-red-900 text-xs">
                            <Zap className="w-3 h-3 mr-1" />
                            Urgente
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <p className="text-xs text-gray-500">
                          {new Date(message.timestamp).toLocaleTimeString("pt-BR", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                        {message.read && <CheckCheck className="w-4 h-4 text-blue-500" />}
                      </div>
                    </div>
                    <p className="text-gray-300 text-sm">{message.content}</p>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div className="space-y-3">
                <Textarea
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Digite sua mensagem para a equipe elétrica..."
                  className="bg-gray-800 border-gray-700 text-white min-h-[100px] focus:border-pirelli-red transition-colors"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && e.ctrlKey) {
                      handleSendMessage()
                    }
                  }}
                  disabled={sending}
                />
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="urgent"
                      checked={isUrgent}
                      onChange={(e) => setIsUrgent(e.target.checked)}
                      className="w-4 h-4 rounded border-gray-700 bg-gray-800 text-pirelli-red focus:ring-pirelli-red"
                    />
                    <label htmlFor="urgent" className="text-sm text-gray-400 flex items-center gap-1 cursor-pointer hover:text-gray-300">
                      <Zap className="w-4 h-4 text-orange-500" />
                      Marcar como urgente
                    </label>
                  </div>
                  <Button
                    onClick={handleSendMessage}
                    disabled={!newMessage.trim() || sending}
                    className="bg-pirelli-red hover:bg-pirelli-red/90 text-white font-medium px-6"
                  >
                    {sending ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                    ) : (
                      <Send className="w-4 h-4 mr-2" />
                    )}
                    Enviar (Ctrl+Enter)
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
