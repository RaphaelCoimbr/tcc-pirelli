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
import { AlertCircle, CheckCircle2, Loader2, AlertTriangle } from "lucide-react"
import { apiClient } from "@/lib/api-client"

export function DeleteUserModal({ isOpen, onOpenChange, onUserDeleted, userToDelete, currentUser }) {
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
    setAdminPassword("")
    setError("")
    setSuccess(false)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!adminPassword.trim()) {
      setError("Digite sua senha de administrador para confirmar")
      return
    }

    setLoading(true)
    setError("")

    try {
      await apiClient.deleteUser(
        userToDelete.id,
        currentUser.id,
        currentUser.username,
        adminPassword
      )

      setSuccess(true)

      // Aguardar um pouco para mostrar mensagem de sucesso
      setTimeout(() => {
        resetForm()
        onUserDeleted(userToDelete)
        handleOpenChange(false)
      }, 1500)
    } catch (err) {
      if (err.message?.includes("Senha de administrador")) {
        setError("Senha de administrador inválida")
      } else if (err.message?.includes("Acesso negado")) {
        setError("Você não tem permissão para excluir usuários")
      } else if (err.message?.includes("master")) {
        setError("Não é possível excluir o administrador master")
      } else {
        setError(err.message || "Erro ao excluir usuário. Tente novamente.")
      }
      console.error("Erro:", err)
    } finally {
      setLoading(false)
    }
  }

  if (!userToDelete) return null

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[500px] bg-gray-950 border-gray-800">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-white flex items-center gap-2">
            <span className="text-red-600">⚠️</span> Excluir Usuário
          </DialogTitle>
          <DialogDescription className="text-gray-400">
            Esta ação é irreversível. Confirme sua senha de administrador.
          </DialogDescription>
        </DialogHeader>

        {success ? (
          <div className="flex flex-col items-center justify-center py-8 space-y-4">
            <CheckCircle2 className="w-16 h-16 text-green-500 animate-pulse" />
            <div className="text-center">
              <p className="text-lg font-semibold text-white">Usuário excluído com sucesso!</p>
              <p className="text-sm text-gray-400 mt-1">{userToDelete.name}</p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Aviso de Exclusão */}
            <div className="flex items-start gap-3 p-4 bg-red-900/20 border border-red-900/50 rounded-lg">
              <AlertTriangle className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-red-400">Atenção!</p>
                <p className="text-sm text-red-300 mt-1">
                  Você está prestes a excluir o usuário <strong>{userToDelete.name}</strong> ({userToDelete.username}). 
                  Esta ação não pode ser desfeita.
                </p>
              </div>
            </div>

            {/* Informações do Usuário */}
            <div className="space-y-3 p-4 bg-gray-900 rounded-lg border border-gray-800">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Nome</p>
                  <p className="text-white font-medium">{userToDelete.name}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wide">Perfil</p>
                  <p className="text-white font-medium capitalize">{userToDelete.role}</p>
                </div>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide">Email</p>
                <p className="text-white font-medium">{userToDelete.email}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase tracking-wide">Username</p>
                <p className="text-white font-medium">{userToDelete.username}</p>
              </div>
            </div>

            {/* Divisor */}
            <div className="border-t border-gray-800" />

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
                autoFocus
              />
              <p className="text-xs text-gray-500">Necessário para confirmar a exclusão do usuário</p>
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
                    Excluindo...
                  </>
                ) : (
                  "Excluir Usuário"
                )}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
