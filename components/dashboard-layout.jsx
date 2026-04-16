"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/lib/auth-context"
import { Button } from "./ui/button"
import {
  Settings,
  Bell,
  LogOut,
  Activity,
  Users,
  FileText,
  History,
  Bot,
  MessageSquare,
  Menu,
  X,
  Wrench,
  ShieldAlert,
  ArrowLeftCircle
} from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

export function DashboardLayout({ children }) {
  const { user, logout } = useAuth()
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [isImpersonated, setIsImpersonated] = useState(false)

  useEffect(() => {
    if (typeof window !== "undefined") {
      setIsImpersonated(localStorage.getItem("is_impersonated") === "true")
    }
  }, [])

  const handleStopImpersonation = () => {
    localStorage.removeItem("is_impersonated")
    // Em um sistema real, voltaríamos para o token do admin. 
    // Aqui simplificamos fazendo logout para limpar o estado.
    logout()
  }

  const navigation = [
    { name: "Máquinas", href: "/machines", icon: Activity },
    { name: "Manutenção", href: "/maintenance", icon: Wrench },
    { name: "Alertas", href: "/alerts", icon: Bell },
    { name: "Assistente IA", href: "/ai-assistant", icon: Bot },
    { name: "Mensagens", href: "/messages", icon: MessageSquare },
    { name: "Usuários", href: "/users", icon: Users },
    { name: "Relatórios", href: "/reports", icon: FileText },
    { name: "Histórico", href: "/history", icon: History },
    { name: "Configurações", href: "/settings", icon: Settings },
  ]

  return (
    <div className="min-h-screen bg-black">
      {/* Impersonation Banner */}
      {isImpersonated && (
        <div className="bg-yellow-600 text-white px-4 py-2 flex items-center justify-between text-sm font-medium sticky top-0 z-[60]">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4" />
            <span>Você está visualizando o sistema como <strong>{user?.name} ({user?.username})</strong></span>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            className="bg-white text-yellow-700 hover:bg-gray-100 border-none h-8"
            onClick={handleStopImpersonation}
          >
            <ArrowLeftCircle className="w-4 h-4 mr-1" />
            Sair do modo de visualização
          </Button>
        </div>
      )}

      {/* Top Bar */}
      <header className="bg-pirelli-dark border-b border-gray-800 sticky top-0 z-50">
        <div className="px-3 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo and Menu Toggle */}
            <div className="flex items-center gap-2 sm:gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden text-gray-400 hover:text-white"
              >
                {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </Button>
              <div className="bg-pirelli-red px-2 sm:px-4 py-1 rounded">
                <span className="text-white font-bold text-sm sm:text-lg">PIRELLI</span>
              </div>
              <span className="text-gray-400 text-xs sm:text-sm hidden sm:block">Monitoramento</span>
            </div>

            {/* User Info */}
            <div className="flex items-center gap-2 sm:gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-xs sm:text-sm text-white">{user?.name}</p>
                <p className="text-xs text-gray-400">{user?.role}</p>
              </div>
              <Button variant="ghost" size="icon" onClick={logout} className="text-gray-400 hover:text-white">
                <LogOut className="w-4 h-4 sm:w-5 sm:h-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex">
        {/* Sidebar - Mobile Drawer */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 lg:hidden z-40 top-16"
            onClick={() => setSidebarOpen(false)}
          />
        )}
        <aside
          className={cn(
            "fixed lg:static inset-y-16 left-0 w-64 bg-pirelli-dark border-r border-gray-800 overflow-y-auto transition-transform duration-300 z-40 lg:z-0",
            sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
          )}
        >
          <nav className="flex-1 p-4 space-y-2">
            {navigation.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-lg transition-colors text-sm sm:text-base",
                    isActive ? "bg-pirelli-red text-white" : "text-gray-400 hover:bg-gray-800 hover:text-white",
                  )}
                >
                  {item.icon && <item.icon className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />}
                  <span>{item.name}</span>
                </Link>
              )
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-3 sm:p-6 lg:p-8 overflow-x-hidden w-full">{children}</main>
      </div>
    </div>
  )
}
