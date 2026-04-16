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

const SETORES = [
  { value: "semi_pronto", label: "Semi-Pronto" },
  { value: "confeccao", label: "Confecção" },
  { value: "bambury", label: "Banbury" },
  { value: "acabamento", label: "Acabamento" },
  { value: "vulcanizacao", label: "Vulcanização" },
]

const TIPOS_MAQUINA = [
  { value: "vulcanizadora", label: "Vulcanizadora" },
  { value: "extrusora", label: "Extrusora" },
  { value: "prensa", label: "Prensa" },
  { value: "misturador", label: "Misturador" },
  { value: "cortadora", label: "Cortadora" },
  { value: "empacotadora", label: "Empacotadora" },
  { value: "esteira", label: "Esteira" },
  { value: "forno", label: "Forno" },
  { value: "bomba", label: "Bomba" },
  { value: "compressor", label: "Compressor" },
  { value: "outro", label: "Outro" },
]

export function AddMachineModal({ isOpen, onOpenChange, onMachineAdded }) {
  const [formData, setFormData] = useState({
    sector: "",
    name: "",
    code: "",
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [codeCheckStatus, setCodeCheckStatus] = useState(null) // "checking", "available", "taken"
  const [allMachines, setAllMachines] = useState([])

  // Carregar máquinas ao abrir o modal
  const handleOpenChange = async (open) => {
    if (open) {
      try {
        const machines = await apiClient.getMachines()
        setAllMachines(machines)
      } catch (err) {
        console.error("Erro ao carregar máquinas:", err)
      }
    } else {
      // Limpar ao fechar
      resetForm()
    }
    onOpenChange(open)
  }

  const resetForm = () => {
    setFormData({ sector: "", name: "", code: "" })
    setError("")
    setSuccess(false)
    setCodeCheckStatus(null)
  }

  // Verificar se o código já existe
  const checkMachineCode = async (code) => {
    if (!code.trim()) {
      setCodeCheckStatus(null)
      return
    }

    setCodeCheckStatus("checking")
    
    // Simular pequeno delay para UX melhor
    await new Promise(resolve => setTimeout(resolve, 300))

    const codeExists = allMachines.some(
      m => m.serial_number?.toLowerCase() === code.toLowerCase()
    )

    if (codeExists) {
      setCodeCheckStatus("taken")
      setError("Este código de máquina já existe no sistema!")
    } else {
      setCodeCheckStatus("available")
      setError("")
    }
  }

  const handleCodeChange = (e) => {
    const newCode = e.target.value
    setFormData(prev => ({ ...prev, code: newCode }))
    
    if (newCode.trim()) {
      checkMachineCode(newCode)
    } else {
      setCodeCheckStatus(null)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    // Validações
    if (!formData.sector) {
      setError("Selecione um setor")
      return
    }
    if (!formData.name.trim()) {
      setError("Digite o nome da máquina")
      return
    }
    if (!formData.code.trim()) {
      setError("Digite o código da máquina")
      return
    }
    if (codeCheckStatus === "taken") {
      setError("Este código já existe no sistema!")
      return
    }

    setLoading(true)
    setError("")

    try {
      // Encontrar o tipo de máquina baseado no nome ou usar genérico
      const machineType = TIPOS_MAQUINA.find(
        t => formData.name.toLowerCase().includes(t.value)
      )?.value || "outro"

      const sectorLabel = SETORES.find(s => s.value === formData.sector)?.label || formData.sector

      const response = await apiClient.createMachine({
        name: formData.name.trim(),
        type: machineType,
        location: sectorLabel,
        serial_number: formData.code.trim(),
        status: "online",
        manufacturer: "Pirelli Industrial",
        model: "Genérico",
        installation_date: new Date().toISOString().split('T')[0],
      })

      setSuccess(true)
      
      // Aguardar um pouco para mostrar mensagem de sucesso
      setTimeout(() => {
        resetForm()
        onMachineAdded(response)
        handleOpenChange(false)
      }, 1500)
    } catch (err) {
      // Tratamento de erros específicos
      if (err.message?.includes("409") || err.message?.includes("já existe")) {
        setError("Este código de máquina já existe no sistema. Use um código único.")
      } else {
        setError(err.message || "Erro ao adicionar máquina. Tente novamente.")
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
            <span className="text-red-600">+</span> Adicionar Nova Máquina
          </DialogTitle>
          <DialogDescription className="text-gray-400">
            Preencha os dados para registrar uma nova máquina no sistema
          </DialogDescription>
        </DialogHeader>

        {success ? (
          <div className="flex flex-col items-center justify-center py-8 space-y-4">
            <CheckCircle2 className="w-16 h-16 text-green-500 animate-pulse" />
            <div className="text-center">
              <p className="text-lg font-semibold text-white">Máquina adicionada com sucesso!</p>
              <p className="text-sm text-gray-400 mt-1">{formData.name}</p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Setor */}
            <div className="space-y-2">
              <Label htmlFor="sector" className="text-white font-semibold">
                Setor <span className="text-red-500">*</span>
              </Label>
              <Select value={formData.sector} onValueChange={(value) => {
                setFormData(prev => ({ ...prev, sector: value }))
                setError("")
              }}>
                <SelectTrigger id="sector" className="bg-gray-900 border-gray-700 text-white hover:border-gray-600">
                  <SelectValue placeholder="Selecione o setor..." />
                </SelectTrigger>
                <SelectContent className="bg-gray-900 border-gray-700">
                  {SETORES.map(setor => (
                    <SelectItem key={setor.value} value={setor.value} className="text-white hover:bg-gray-800">
                      {setor.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Nome da Máquina */}
            <div className="space-y-2">
              <Label htmlFor="name" className="text-white font-semibold">
                Nome da Máquina <span className="text-red-500">*</span>
              </Label>
              <Input
                id="name"
                placeholder="Ex: Vulcanizadora Linha 1, Prensa A, etc."
                value={formData.name}
                onChange={(e) => {
                  setFormData(prev => ({ ...prev, name: e.target.value }))
                  setError("")
                }}
                className="bg-gray-900 border-gray-700 text-white placeholder-gray-500 focus:border-red-600 focus:ring-red-600"
                disabled={loading}
              />
              <p className="text-xs text-gray-500">Digite um nome descritivo para a máquina</p>
            </div>

            {/* Código da Máquina */}
            <div className="space-y-2">
              <Label htmlFor="code" className="text-white font-semibold">
                Código da Máquina <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <Input
                  id="code"
                  placeholder="Ex: VULC-L1-001, PRN-A-001, etc."
                  value={formData.code}
                  onChange={handleCodeChange}
                  className="bg-gray-900 border-gray-700 text-white placeholder-gray-500 focus:border-red-600 focus:ring-red-600 pr-10"
                  disabled={loading}
                />
                {formData.code && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    {codeCheckStatus === "checking" && (
                      <Loader2 className="w-5 h-5 text-yellow-500 animate-spin" />
                    )}
                    {codeCheckStatus === "available" && (
                      <CheckCircle2 className="w-5 h-5 text-green-500" />
                    )}
                    {codeCheckStatus === "taken" && (
                      <AlertCircle className="w-5 h-5 text-red-500" />
                    )}
                  </div>
                )}
              </div>
              <p className="text-xs text-gray-500">
                Código único para identificar a máquina no sistema
              </p>
              {codeCheckStatus === "available" && (
                <p className="text-xs text-green-500 font-medium">✓ Código disponível</p>
              )}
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
                disabled={loading || codeCheckStatus === "taken"}
                className="bg-red-600 hover:bg-red-700 text-white font-semibold"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Adicionando...
                  </>
                ) : (
                  "Adicionar Máquina"
                )}
              </Button>
            </DialogFooter>
          </form>
        )}
      </DialogContent>
    </Dialog>
  )
}
