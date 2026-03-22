"use client"

import { useState } from "react"
import { useAuth } from "@/lib/auth-context"
import { Button } from "./ui/button"
import {
  LayoutDashboard,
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
} from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

export function DashboardLayout({ children }) {
  const { user, logout } = useAuth()
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: null },
    { name: "Máquinas", href: "/machines", icon: null },
    { name: "Alertas", href: "/alerts", icon: null },
    { name: "Assistente IA", href: "/ai-assistant", icon: null },
    { name: "Mensagens", href: "/messages", icon: null },
    { name: "Usuários", href: "/users", icon: null },
    { name: "Relatórios", href: "/reports", icon: null },
    { name: "Histórico", href: "/history", icon: null },
    { name: "Configurações", href: "/settings", icon: null },
  ]

  return (
    <div className="min-h-screen bg-black">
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
                  <div className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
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
