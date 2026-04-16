"use client"

import { useState, useEffect, useMemo } from "react"
import { ProtectedRoute } from "@/components/protected-route"
import { DashboardLayout } from "@/components/dashboard-layout"
import { apiClient } from "@/lib/api-client"
import { useAuth } from "@/lib/auth-context"
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle,
  CardFooter
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { 
  Wrench, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  History, 
  User, 
  ClipboardList,
  Search,
  ArrowRight,
  Zap,
  Plus
} from "lucide-react"
import { toast } from "sonner"
import { format } from "date-fns"
import { ptBR } from "date-fns/locale"

export default function MaintenancePage() {
  const { user } = useAuth()
  const [tickets, setTickets] = useState([])
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [isResolveDialogOpen, setIsResolveDialogOpen] = useState(false)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [selectedTicket, setSelectedTicket] = useState(null)
  const [activeTab, setActiveTab] = useState("all")
  const [machines, setMachines] = useState([])

  // Sincronizar activeTab com a área do usuário quando carregar
  useEffect(() => {
    if (user?.area) {
      setActiveTab(user.area)
    }
  }, [user])
  
  const [resolveForm, setResolveForm] = useState({
    technician_id: "",
    problem_found: "",
    solution_applied: "",
    observations: ""
  })

  const [createForm, setCreateForm] = useState({
    machine_id: "",
    description: "",
    tipo_area: ""
  })

  const [isUpdating, setIsUpdating] = useState(false)

  useEffect(() => {
    fetchData()
    loadMachines()
    // Atualizar dados a cada 15 segundos para sincronização em tempo real
    const interval = setInterval(fetchData, 15000)
    return () => clearInterval(interval)
  }, [])

  const fetchData = async () => {
    try {
      setIsUpdating(true)
      const [ticketsData, historyData] = await Promise.all([
        apiClient.getMaintenanceTickets(),
        apiClient.getMaintenanceHistory()
      ])
      setTickets(ticketsData)
      setHistory(historyData)
    } catch (error) {
      console.error("Erro ao carregar dados:", error)
      toast.error("Erro ao carregar chamados")
    } finally {
      setLoading(false)
      setIsUpdating(false)
    }
  }

  const loadMachines = async () => {
    try {
      const data = await apiClient.getMachines()
      setMachines(data)
    } catch (error) {
      console.error("Erro ao carregar máquinas:", error)
    }
  }

  const handleAssume = async (ticketId) => {
    try {
      setIsUpdating(true)
      await apiClient.updateMaintenanceTicket(ticketId, "assume", { 
        technician: user?.name || "Técnico Autenticado" 
      })
      toast.success("Você assumiu o chamado")
      await fetchData()
    } catch (error) {
      toast.error("Erro ao assumir chamado")
    } finally {
      setIsUpdating(false)
    }
  }

  const openResolveDialog = (ticket) => {
    setSelectedTicket(ticket)
    setResolveForm({
      technician_id: "",
      problem_found: "",
      solution_applied: "",
      observations: ""
    })
    setIsResolveDialogOpen(true)
  }

  const handleResolve = async (e) => {
    e.preventDefault()
    
    if (!resolveForm.technician_id || !resolveForm.problem_found || !resolveForm.solution_applied) {
      toast.error("Por favor, preencha todos os campos obrigatórios")
      return
    }

    try {
      setIsUpdating(true)
      await apiClient.updateMaintenanceTicket(selectedTicket.id, "resolve", {
        technician: `${user?.name} (ID: ${resolveForm.technician_id})`,
        problem_found: resolveForm.problem_found,
        solution_applied: resolveForm.solution_applied,
        observations: resolveForm.observations
      })
      
      toast.success("Chamado resolvido com sucesso e alerta sincronizado")
      setIsResolveDialogOpen(false)
      await fetchData()
    } catch (error) {
      toast.error("Erro ao resolver chamado")
    } finally {
      setIsUpdating(false)
    }
  }

  const handleCreateTicket = async (e) => {
    e.preventDefault()
    
    if (!createForm.machine_id || !createForm.description || !createForm.tipo_area) {
      toast.error("Por favor, preencha todos os campos obrigatórios")
      return
    }

    try {
      setIsUpdating(true)
      const machine = machines.find(m => m.id === parseInt(createForm.machine_id))
      
      await apiClient.createMaintenanceTicket({
        machine_id: parseInt(createForm.machine_id),
        machine_name: machine?.name || "Máquina Desconhecida",
        description: createForm.description,
        tipo_area: createForm.tipo_area
      })
      
      toast.success("Chamado criado com sucesso")
      setIsCreateDialogOpen(false)
      setCreateForm({ machine_id: "", description: "", tipo_area: "" })
      await fetchData()
    } catch (error) {
      toast.error("Erro ao criar chamado")
    } finally {
      setIsUpdating(false)
    }
  }

  const filteredTickets = useMemo(() => {
    // Regra: Se não for admin, só vê a própria área
    const userArea = user?.area?.toLowerCase()
    const isAdmin = user?.role === "admin"

    let filtered = tickets

    if (!isAdmin && userArea) {
      filtered = tickets.filter(t => t.tipo_area?.toLowerCase() === userArea)
    } else if (activeTab !== "all") {
      filtered = tickets.filter(t => t.tipo_area?.toLowerCase() === activeTab)
    }

    return filtered
  }, [tickets, activeTab, user])

  const getStatusBadge = (status) => {
    switch (status) {
      case "Pendente":
        return <Badge variant="destructive" className="bg-red-600 text-white">Pendente</Badge>
      case "Em andamento":
        return <Badge className="bg-yellow-600 text-white border-transparent">Em andamento</Badge>
      case "Resolvido":
        return <Badge className="bg-green-600 text-white border-transparent">Resolvido</Badge>
      default:
        return <Badge>{status}</Badge>
    }
  }

  const getAreaIcon = (area) => {
    if (area === "elétrica") return <Zap className="h-4 w-4 text-yellow-500" />
    if (area === "mecânica") return <Wrench className="h-4 w-4 text-blue-500" />
    return null
  }

  const getAreaColor = (area) => {
    if (area === "elétrica") return "border-l-yellow-500"
    if (area === "mecânica") return "border-l-blue-500"
    return "border-l-primary"
  }

  return (
    <ProtectedRoute>
      <DashboardLayout title="Gerenciamento de Manutenção">
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Painel de Chamados</h2>
              <p className="text-muted-foreground">
                Visualize e gerencie os chamados de manutenção industrial por área técnica.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={fetchData} disabled={loading || isUpdating}>
                <Clock className={`mr-2 h-4 w-4 ${loading || isUpdating ? 'animate-spin' : ''}`} />
                {loading || isUpdating ? 'Atualizando...' : 'Atualizar'}
              </Button>
              <Button className="bg-red-600 hover:bg-red-700" onClick={() => setIsCreateDialogOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Novo Chamado
              </Button>
            </div>
          </div>

          <Tabs defaultValue="active" className="w-full">
            <TabsList className="grid w-full grid-cols-2 max-w-[400px]">
              <TabsTrigger value="active" className="flex items-center gap-2">
                <Wrench className="h-4 w-4" />
                Ativos ({tickets.length})
              </TabsTrigger>
              <TabsTrigger value="history" className="flex items-center gap-2">
                <History className="h-4 w-4" />
                Histórico
              </TabsTrigger>
            </TabsList>

            <TabsContent value="active" className="mt-6 space-y-6">
              {user?.role === "admin" && (
                <div className="flex items-center gap-2 p-1 bg-muted rounded-lg w-fit">
                  <Button 
                    variant={activeTab === "all" ? "secondary" : "ghost"} 
                    size="sm" 
                    onClick={() => setActiveTab("all")}
                    className="text-xs"
                  >
                    Todos
                  </Button>
                  <Button 
                    variant={activeTab === "elétrica" ? "secondary" : "ghost"} 
                    size="sm" 
                    onClick={() => setActiveTab("elétrica")}
                    className="text-xs flex items-center gap-1"
                  >
                    <Zap className="h-3 w-3" /> Elétrica
                  </Button>
                  <Button 
                    variant={activeTab === "mecânica" ? "secondary" : "ghost"} 
                    size="sm" 
                    onClick={() => setActiveTab("mecânica")}
                    className="text-xs flex items-center gap-1"
                  >
                    <Wrench className="h-3 w-3" /> Mecânica
                  </Button>
                </div>
              )}

              {user?.role !== "admin" && user?.area && (
                <div className="flex items-center gap-2 py-2">
                  <Badge variant="outline" className="px-3 py-1 flex items-center gap-2 bg-red-900/10 border-red-900/30 text-red-400">
                    {user.area === "elétrica" ? <Zap className="h-3 w-3" /> : <Wrench className="h-3 w-3" />}
                    Fila de Chamados: {user.area.charAt(0).toUpperCase() + user.area.slice(1)}
                  </Badge>
                </div>
              )}

              {filteredTickets.length === 0 ? (
                <Card className="border-dashed">
                  <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                    <CheckCircle2 className="h-12 w-12 text-muted-foreground mb-4 opacity-20" />
                    <h3 className="text-lg font-medium">Nenhum chamado {activeTab !== "all" ? `de ${activeTab}` : "ativo"}</h3>
                    <p className="text-muted-foreground max-w-xs">
                      Não há chamados registrados para esta categoria no momento.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {filteredTickets.map((ticket) => (
                    <Card key={ticket.id} className={`flex flex-col overflow-hidden border-l-4 ${getAreaColor(ticket.tipo_area)}`}>
                      <CardHeader className="pb-3">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex gap-2">
                            {getStatusBadge(ticket.status)}
                            <Badge variant="outline" className="flex items-center gap-1 capitalize">
                              {getAreaIcon(ticket.tipo_area)}
                              {ticket.tipo_area}
                            </Badge>
                          </div>
                          <span className="text-xs text-muted-foreground">
                            #{ticket.id}
                          </span>
                        </div>
                        <CardTitle className="text-xl">{ticket.machine_name}</CardTitle>
                        <CardDescription className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          Aberto em {format(new Date(ticket.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="pb-4 flex-grow">
                        <div className="space-y-4">
                          <div>
                            <Label className="text-xs font-bold uppercase text-muted-foreground">Descrição do Problema</Label>
                            <p className="text-sm mt-1">{ticket.description}</p>
                          </div>
                          
                          {ticket.technician && (
                            <div className="flex items-center gap-2 p-2 bg-muted rounded-md">
                              <User className="h-4 w-4 text-primary" />
                              <div className="text-xs">
                                <p className="font-semibold">Técnico Responsável:</p>
                                <p>{ticket.technician}</p>
                              </div>
                            </div>
                          )}
                        </div>
                      </CardContent>
                      <CardFooter className="bg-muted/50 pt-4">
                        {ticket.status === "Pendente" ? (
                          <Button className="w-full" onClick={() => handleAssume(ticket.id)}>
                            <Wrench className="mr-2 h-4 w-4" />
                            Assumir Chamado
                          </Button>
                        ) : (
                          <Button className="w-full" variant="success" onClick={() => openResolveDialog(ticket)}>
                            <CheckCircle2 className="mr-2 h-4 w-4" />
                            Resolver
                          </Button>
                        )}
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="history" className="mt-6">
              <Card>
                <CardHeader>
                  <CardTitle>Histórico de Atendimentos</CardTitle>
                  <CardDescription>Registro completo de manutenções realizadas.</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {history.length === 0 ? (
                      <p className="text-center py-8 text-muted-foreground">Nenhum histórico disponível.</p>
                    ) : (
                      history.map((item) => (
                        <div key={item.id} className={`flex flex-col md:flex-row gap-4 p-4 border-l-4 ${getAreaColor(item.tipo_area)} border rounded-lg hover:bg-muted/50 transition-colors`}>
                          <div className="flex-shrink-0 flex flex-col items-center justify-center w-12 h-12 rounded-full bg-green-100 text-green-600">
                            {getAreaIcon(item.tipo_area) || <CheckCircle2 className="h-6 w-6" />}
                          </div>
                          <div className="flex-grow space-y-2">
                            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <h4 className="font-bold text-lg">{item.machine_name}</h4>
                                <Badge variant="outline" className="text-[10px] h-5 capitalize">{item.tipo_area}</Badge>
                              </div>
                              <span className="text-xs text-muted-foreground">
                                Resolvido em {format(new Date(item.resolved_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                              </span>
                            </div>
                            <div className="grid md:grid-cols-2 gap-4 text-sm">
                              <div>
                                <p className="font-semibold text-xs uppercase text-muted-foreground">Problema Encontrado</p>
                                <p>{item.problem_found}</p>
                              </div>
                              <div>
                                <p className="font-semibold text-xs uppercase text-muted-foreground">Solução Aplicada</p>
                                <p>{item.solution_applied}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-4 pt-2 border-t text-xs text-muted-foreground">
                              <span className="flex items-center gap-1"><User className="h-3 w-3" /> {item.technician}</span>
                              <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> Duração: {
                                Math.round((new Date(item.resolved_at) - new Date(item.started_at)) / (1000 * 60))
                              } min</span>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Modal de Resolução */}
        <Dialog open={isResolveDialogOpen} onOpenChange={setIsResolveDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Resolver Chamado</DialogTitle>
              <DialogDescription>
                Preencha os detalhes técnicos da manutenção realizada para a máquina {selectedTicket?.machine_name}.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleResolve}>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="tech_id">ID do Técnico (RE)</Label>
                  <Input 
                    id="tech_id" 
                    placeholder="Digite seu RE" 
                    value={resolveForm.technician_id}
                    onChange={(e) => setResolveForm({...resolveForm, technician_id: e.target.value})}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="problem">Problema Encontrado</Label>
                  <Textarea 
                    id="problem" 
                    placeholder="Descreva o que foi identificado..." 
                    value={resolveForm.problem_found}
                    onChange={(e) => setResolveForm({...resolveForm, problem_found: e.target.value})}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="solution">Solução Aplicada</Label>
                  <Textarea 
                    id="solution" 
                    placeholder="Descreva o que foi feito para resolver..." 
                    value={resolveForm.solution_applied}
                    onChange={(e) => setResolveForm({...resolveForm, solution_applied: e.target.value})}
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="obs">Observações Adicionais</Label>
                  <Textarea 
                    id="obs" 
                    placeholder="Opcional..." 
                    value={resolveForm.observations}
                    onChange={(e) => setResolveForm({...resolveForm, observations: e.target.value})}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsResolveDialogOpen(false)}>Cancelar</Button>
                <Button type="submit" variant="success" disabled={isUpdating}>
                  {isUpdating ? "Processando..." : "Finalizar e Resolver"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Modal de Criação */}
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Novo Chamado de Manutenção</DialogTitle>
              <DialogDescription>
                Crie um novo chamado manual para uma máquina específica.
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreateTicket}>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="machine">Máquina</Label>
                  <Select 
                    value={createForm.machine_id} 
                    onValueChange={(value) => setCreateForm({...createForm, machine_id: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione a máquina" />
                    </SelectTrigger>
                    <SelectContent>
                      {machines.map(m => (
                        <SelectItem key={m.id} value={m.id.toString()}>{m.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="area">Área Técnica</Label>
                  <Select 
                    value={createForm.tipo_area} 
                    onValueChange={(value) => setCreateForm({...createForm, tipo_area: value})}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione a área" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="elétrica">Elétrica ⚡</SelectItem>
                      <SelectItem value="mecânica">Mecânica 🔧</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="desc">Descrição do Problema</Label>
                  <Textarea 
                    id="desc" 
                    placeholder="Descreva o problema ou motivo da manutenção..." 
                    value={createForm.description}
                    onChange={(e) => setCreateForm({...createForm, description: e.target.value})}
                    required
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>Cancelar</Button>
                <Button type="submit" className="bg-red-600 hover:bg-red-700" disabled={isUpdating}>
                  {isUpdating ? "Criando..." : "Criar Chamado"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </DashboardLayout>
    </ProtectedRoute>
  )
}
