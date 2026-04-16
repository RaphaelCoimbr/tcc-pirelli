"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react"
import { apiClient } from "@/lib/api-client"

const ROLES = [
  { value: "admin", label: "Administrador" },
  { value: "operator", label: "Operador" },
  { value: "viewer", label: "Visualizador" },
]

const AREAS = [
  { value: "mecânica", label: "Mecânica" },
  { value: "elétrica", label: "Elétrica" },
]

export function CreateUserModal({ isOpen, onOpenChange, onUserCreated, currentUser }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    username: "",
    password: "",
    role: "operator",
    area: "mecânica",
  })

  const [adminPassword, setAdminPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)

  const handleOpenChange = (open) => {
    if (!open) {
      resetForm()
    }
    onOpenChange(open)
  }

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      username: "",
      password: "",
      role: "operator",
      area: "mecânica",
    })
    setAdminPassword("")
    setError("")
    setSuccess(false)
  }

  const validateForm = () => {
    if (!formData.name.trim()) {
      setError("Digite o nome do usuário")
      return false
    }
    if (!formData.email.trim()) {
      setError("Digite o email do usuário")
      return false
    }
    if (!formData.email.includes("@")) {
      setError("Email inválido")
      return false
    }
    if (!formData.username.trim()) {
      setError("Digite o username do usuário")
      return false
    }
    if (!formData.password.trim()) {
      setError("Digite a senha do novo usuário")
      return false
    }
    if (formData.password.length < 6) {
      setError("A senha deve ter no mínimo 6 caracteres")
      return false
    }
    if (!adminPassword.trim()) {
      setError("Digite sua senha de administrador para confirmar")
      return false
    }
    return true
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) return

    setLoading(true)
    setError("")

    try {
      const response = await apiClient.createUser(
        formData,
        currentUser.id,
        currentUser.username,
        adminPassword
      )

      setSuccess(true)

      // Aguardar um pouco para mostrar mensagem de sucesso
      setTimeout(() => {
        resetForm()
        onUserCreated(response)
        handleOpenChange(false)
      }, 1500)
    } catch (err) {
      if (err.message?.includes("Senha de administrador")) {
        setError("Senha de administrador inválida")
      } else if (err.message?.includes("Acesso negado")) {
        setError("Você não tem permissão para criar usuários")
      } else {
        setError(err.message || "Erro ao criar usuário. Tente novamente.")
      }
      console.error("Erro:", err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[500px] bg-gray-950 border-gray-800">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-white flex items-center gap-2">
            <span className="text-red-600">+</span> Novo Usuário
          </DialogTitle>
          <DialogDescription className="text-gray-400">
            Preencha os dados para criar um novo usuário no sistema
          </DialogDescription>
        </DialogHeader>

        {success ? (
          <div className="flex flex-col items-center justify-center py-8 space-y-4">
            <CheckCircle2 className="w-16 h-16 text-green-500 animate-pulse" />
            <div className="text-center">
              <p className="text-lg font-semibold text-white">Usuário criado com sucesso!</p>
              <p className="text-sm text-gray-400 mt-1">{formData.name}</p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Nome */}
            <div className="space-y-2">
              <Label htmlFor="name" className="text-white font-semibold">
                Nome <span className="text-red-500">*</span>
              </Label>
              <Input
                id="name"
                placeholder="Ex: João Silva"
                value={formData.name}
                onChange={(e) => {
                  setFormData(prev => ({ ...prev, name: e.target.value }))
                  setError("")
                }}
                className="bg-gray-900 border-gray-700 text-white placeholder-gray-500 focus:border-red-600 focus:ring-red-600"
                disabled={loading}
              />
            </div>

            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-white font-semibold">
                Email <span className="text-red-500">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="Ex: joao@pirelli.com"
                value={formData.email}
                onChange={(e) => {
                  setFormData(prev => ({ ...prev, email: e.target.value }))
                  setError("")
                }}
                className="bg-gray-900 border-gray-700 text-white placeholder-gray-500 focus:border-red-600 focus:ring-red-600"
                disabled={loading}
              />
            </div>

            {/* Username */}
            <div className="space-y-2">
              <Label htmlFor="username" className="text-white font-semibold">
                Username <span className="text-red-500">*</span>
              </Label>
              <Input
                id="username"
                placeholder="Ex: joao.silva"
                value={formData.username}
                onChange={(e) => {
                  setFormData(prev => ({ ...prev, username: e.target.value }))
                  setError("")
                }}
                className="bg-gray-900 border-gray-700 text-white placeholder-gray-500 focus:border-red-600 focus:ring-red-600"
                disabled={loading}
              />
            </div>

            {/* Senha do Novo Usuário */}
            <div className="space-y-2">
              <Label htmlFor="password" className="text-white font-semibold">
                Senha <span className="text-red-500">*</span>
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="Digite a senha do novo usuário"
                value={formData.password}
                onChange={(e) => {
                  setFormData(prev => ({ ...prev, password: e.target.value }))
                  setError("")
                }}
                className="bg-gray-900 border-gray-700 text-white placeholder-gray-500 focus:border-red-600 focus:ring-red-600"
                disabled={loading}
              />
              <p className="text-xs text-gray-500">Mínimo 6 caracteres</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Perfil */}
              <div className="space-y-2">
                <Label htmlFor="role" className="text-white font-semibold">
                  Perfil <span className="text-red-500">*</span>
                </Label>
                <Select value={formData.role} onValueChange={(value) => {
                  setFormData(prev => ({ ...prev, role: value }))
                  setError("")
                }}>
                  <SelectTrigger id="role" className="bg-gray-900 border-gray-700 text-white hover:border-gray-600">
                    <SelectValue placeholder="Selecione o perfil..." />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-900 border-gray-700">
                    {ROLES.map(role => (
                      <SelectItem key={role.value} value={role.value} className="text-white hover:bg-gray-800">
                        {role.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Área de Atuação */}
              <div className="space-y-2">
                <Label htmlFor="area" className="text-white font-semibold">
                  Área de Atuação <span className="text-red-500">*</span>
                </Label>
                <Select value={formData.area} onValueChange={(value) => {
                  setFormData(prev => ({ ...prev, area: value }))
                  setError("")
                }}>
                  <SelectTrigger id="area" className="bg-gray-900 border-gray-700 text-white hover:border-gray-600">
                    <SelectValue placeholder="Selecione a área..." />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-900 border-gray-700">
                    {AREAS.map(area => (
                      <SelectItem key={area.value} value={area.value} className="text-white hover:bg-gray-800">
                        {area.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Divisor */}
            <div className="border-t border-gray-800 my-6" />

            {/* Confirmação de Senha de Administrador */}
            <div className="space-y-2">
              <Label htmlFor="adminPassword" className="text-white font-semibold flex items-center gap-2">
                <span className="text-yellow-600">🔐</span> Sua Senha (Confirmação) <span className="text-red-500">*</span>
              </Label>
              <Input
                id="adminPassword"
                type="password"
                placeholder="Digite sua senha de administrador"
                value={adminPassword}
                onChange={(e) => {
                  setAdminPassword(e.target.value)
                  setError("")
                }}
                className="bg-gray-900 border-gray-700 text-white placeholder-gray-500 focus:border-red-600 focus:ring-red-600"
                disabled={loading}
              />
              <p className="text-xs text-gray-500">Necessário para confirmar a criação do usuário</p>
            </div>

            {/* Mensagem de Erro */}
            {error && (
              <div className="flex items-start gap-3 p-3 bg-red-900/20 border border-red-900/50 rounded-lg">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-400">{error}</p>
              </div>
            )}

            {/* Footer */}
            <DialogFooter className="gap-3 pt-6">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
                disabled={loading}
                className="border-gray-700 text-gray-300 hover:bg-gray-800 hover:text-white"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="bg-red-600 hover:bg-red-700 text-white font-semibold"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Criando...
                  </>
                ) : (
                  "Criar Usuário"
                )}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
