"use client"

import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { ProtectedRoute } from "@/components/protected-route"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { User, Plus, Search, Edit, Trash2, Eye, ShieldCheck, LogIn } from "lucide-react"
import { apiClient } from "@/lib/api-client"
import { useAuth } from "@/lib/auth-context"
import { formatDistanceToNow } from "date-fns"
import { ptBR } from "date-fns/locale"
import { toast } from "sonner"
import { CreateUserModal } from "@/components/create-user-modal"
import { DeleteUserModal } from "@/components/delete-user-modal"
import { LoginModal } from "@/components/login-modal"

export default function UsersPage() {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState([])
  const [searchTerm, setSearchTerm] = useState("")
  const [loading, setLoading] = useState(true)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false)
  const [targetUserForLogin, setTargetUserForLogin] = useState(null)
  const [userToDelete, setUserToDelete] = useState(null)

  const isMaster = currentUser?.is_master || currentUser?.username === "coimbra001"

  useEffect(() => {
    loadUsers()
  }, [])

  const loadUsers = async () => {
    try {
      setLoading(true)
      const data = await apiClient.getUsers()
      setUsers(data)
    } catch (error) {
      console.error("Failed to load users:", error)
      toast.error("Erro ao carregar usuários")
    } finally {
      setLoading(false)
    }
  }

  const handleImpersonate = async (targetUser) => {
    if (currentUser?.role !== "admin") return
    
    try {
      toast.info(`Assumindo conta de ${targetUser.name}...`)
      const response = await apiClient.impersonate(targetUser.id, currentUser.id)
      if (response.access_token) {
        localStorage.setItem("auth_token", response.access_token)
        localStorage.setItem("is_impersonated", "true")
        window.location.href = "/machines"
      }
    } catch (error) {
      toast.error("Erro ao assumir conta: " + error.message)
    }
  }

  const handleRealLoginClick = (targetUser) => {
    if (currentUser?.role !== "admin") return
    setTargetUserForLogin(targetUser)
    setIsLoginModalOpen(true)
  }

  const performRealLogin = async (password) => {
    if (!targetUserForLogin) return

    try {
      toast.info(`Realizando login real como ${targetUserForLogin.name}...`)
      const response = await apiClient.adminRealLogin(
        targetUserForLogin.email || targetUserForLogin.username,
        password,
        currentUser.id
      )
      if (response.access_token) {
        localStorage.setItem("auth_token", response.access_token)
        localStorage.setItem("is_impersonated", "true")
        toast.success(`Login real como ${targetUserForLogin.name} realizado com sucesso`)
        window.location.href = "/machines"
      }
    } catch (error) {
      toast.error("Erro ao fazer login real: " + error.message)
    }
  }

  const handleDeleteUser = (user) => {
    setUserToDelete(user)
    setIsDeleteModalOpen(true)
  }

  const handleUserDeleted = () => {
    toast.success("Usuário excluído com sucesso")
    loadUsers()
  }

  const handleUserCreated = () => {
    toast.success("Usuário criado com sucesso")
    loadUsers()
  }

  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.username.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const getRoleBadge = (role) => {
    const colors = {
      admin: "bg-pirelli-red text-white border-pirelli-red",
      operator: "bg-blue-900/30 text-blue-400 border-blue-900",
      viewer: "bg-gray-900/30 text-gray-400 border-gray-700",
    }
    return colors[role] || "bg-gray-600 text-white"
  }

  const getStatusBadge = (status) => {
    return status === "active"
      ? "bg-green-900/30 text-green-400 border-green-900"
      : "bg-gray-900/30 text-gray-400 border-gray-700"
  }

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-3xl font-bold text-white">Usuários</h1>
                {isMaster && <Badge className="bg-yellow-600 text-white border-none">Master Access</Badge>}
              </div>
              <p className="text-gray-400 mt-1">Gerencie os usuários e permissões do sistema</p>
            </div>
            {isMaster && (
              <Button className="bg-pirelli-red hover:bg-red-700 text-white" onClick={() => setIsCreateModalOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Novo Usuário
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="bg-gray-900 border-gray-800">
              <CardContent className="pt-6">
                <p className="text-sm text-gray-400 mb-1">Total</p>
                <p className="text-2xl font-bold text-white">{users.length}</p>
              </CardContent>
            </Card>
            <Card className="bg-gray-900 border-pirelli-red/30">
              <CardContent className="pt-6">
                <p className="text-sm text-gray-400 mb-1">Administradores</p>
                <p className="text-2xl font-bold text-pirelli-red">{users.filter((u) => u.role === "admin").length}</p>
              </CardContent>
            </Card>
            <Card className="bg-gray-900 border-blue-900/30">
              <CardContent className="pt-6">
                <p className="text-sm text-gray-400 mb-1">Operadores</p>
                <p className="text-2xl font-bold text-blue-400">{users.filter((u) => u.role === "operator").length}</p>
              </CardContent>
            </Card>
            <Card className="bg-gray-900 border-green-900/30">
              <CardContent className="pt-6">
                <p className="text-sm text-gray-400 mb-1">Ativos</p>
                <p className="text-2xl font-bold text-green-400">{users.filter((u) => u.status === "active").length}</p>
              </CardContent>
            </Card>
          </div>

          <Card className="bg-gray-900 border-gray-800">
            <CardHeader>
              <div className="flex items-center gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <Input
                    placeholder="Buscar por nome, email ou username..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 bg-gray-800 border-gray-700 text-white"
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <p className="text-center text-gray-400 py-8">Carregando...</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-800">
                        <th className="text-left py-3 px-4 text-gray-400 font-medium">Usuário</th>
                        <th className="text-left py-3 px-4 text-gray-400 font-medium">Username</th>
                        <th className="text-left py-3 px-4 text-gray-400 font-medium">Área</th>
                        <th className="text-left py-3 px-4 text-gray-400 font-medium">Perfil</th>
                        <th className="text-left py-3 px-4 text-gray-400 font-medium">Status</th>
                        <th className="text-left py-3 px-4 text-gray-400 font-medium">Criação</th>
                        <th className="text-right py-3 px-4 text-gray-400 font-medium">Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map((user) => (
                        <tr key={user.id} className="border-b border-gray-800 hover:bg-gray-800/50">
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-3">
                              <div className={`w-10 h-10 rounded-full flex items-center justify-center ${user.is_master ? 'bg-yellow-600' : 'bg-pirelli-red'}`}>
                                {user.is_master ? <ShieldCheck className="w-5 h-5 text-white" /> : <User className="w-5 h-5 text-white" />}
                              </div>
                              <div>
                                <p className="text-white font-medium">{user.name}</p>
                                <p className="text-sm text-gray-400">{user.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4 text-gray-300">{user.username}</td>
                          <td className="py-4 px-4">
                            {user.area ? (
                              <Badge variant="outline" className={user.area === 'elétrica' ? 'bg-yellow-900/30 text-yellow-500 border-yellow-900' : 'bg-blue-900/30 text-blue-500 border-blue-900'}>
                                {user.area.charAt(0).toUpperCase() + user.area.slice(1)}
                              </Badge>
                            ) : (
                              <span className="text-gray-600 text-xs">-</span>
                            )}
                          </td>
                          <td className="py-4 px-4">
                            <Badge variant="outline" className={getRoleBadge(user.role)}>
                              {user.role}
                            </Badge>
                          </td>
                          <td className="py-4 px-4">
                            <Badge variant="outline" className={getStatusBadge(user.status)}>
                              {user.status}
                            </Badge>
                          </td>
                          <td className="py-4 px-4 text-gray-300 text-sm">
                            {user.created_at ? formatDistanceToNow(new Date(user.created_at), {
                              addSuffix: true,
                              locale: ptBR,
                            }) : "N/A"}
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center justify-end gap-2">
                              {currentUser?.role === "admin" && user.id !== currentUser.id && user.role !== "admin" && (
                                <>
                                  <Button 
                                    variant="ghost" 
                                    size="sm" 
                                    className="text-blue-400 hover:text-blue-300 hover:bg-blue-900/20"
                                    title="Assumir conta sem senha"
                                    onClick={() => handleImpersonate(user)}
                                  >
                                    <Eye className="w-4 h-4 mr-1" />
                                    Assumir
                                  </Button>
                                  <Button 
                                    variant="ghost" 
                                    size="sm" 
                                    className="text-green-400 hover:text-green-300 hover:bg-green-900/20"
                                    title="Login real com credenciais do usuario"
                                    onClick={() => handleRealLoginClick(user)}
                                  >
                                    <LogIn className="w-4 h-4 mr-1" />
                                    Login Real
                                  </Button>
                                </>
                              )}
                              <Button variant="ghost" size="icon" className="text-gray-400 hover:text-white" onClick={() => toast.info("Edição em desenvolvimento")}>
                                <Edit className="w-4 h-4" />
                              </Button>
                              {isMaster && !user.is_master && (
                                <Button variant="ghost" size="icon" className="text-gray-400 hover:text-red-500" onClick={() => handleDeleteUser(user)}>
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Modais */}
        <CreateUserModal 
          isOpen={isCreateModalOpen}
          onOpenChange={setIsCreateModalOpen}
          onUserCreated={handleUserCreated}
          currentUser={currentUser}
        />
        <DeleteUserModal
          isOpen={isDeleteModalOpen}
          onOpenChange={setIsDeleteModalOpen}
          onUserDeleted={handleUserDeleted}
          userToDelete={userToDelete}
          currentUser={currentUser}
        />
        <LoginModal
          isOpen={isLoginModalOpen}
          onClose={() => setIsLoginModalOpen(false)}
          onConfirm={performRealLogin}
          targetUser={targetUserForLogin}
        />
      </DashboardLayout>
    </ProtectedRoute>
  )
}
