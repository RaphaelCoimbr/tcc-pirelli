import { NextResponse } from "next/server"
const mockActivities = [
  {
    id: 1,
    type: "alert_created",
    description: "Alerta crítico de temperatura criado",
    user: "Sistema",
    machine: "Extrusora 01",
    details: "Temperatura acima do limite: 95°C",
    timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
  },
  {
    id: 2,
    type: "alert_resolved",
    description: "Alerta de vibração resolvido",
    user: "João Silva",
    machine: "Prensa 02",
    details: "Vibração normalizada após manutenção",
    timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 3,
    type: "machine_maintenance",
    description: "Máquina colocada em manutenção",
    user: "Maria Santos",
    machine: "Misturador 01",
    details: "Manutenção preventiva programada",
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 4,
    type: "machine_online",
    description: "Máquina voltou ao estado online",
    user: "Sistema",
    machine: "Extrusora 03",
    details: "Conexão restabelecida com sucesso",
    timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 5,
    type: "user_login",
    description: "Login realizado",
    user: "coimbra001",
    machine: "-",
    details: "Acesso ao sistema via web",
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 6,
    type: "alert_acknowledged",
    description: "Alerta reconhecido",
    user: "João Silva",
    machine: "Calendário 01",
    details: "Alerta de pressão reconhecido",
    timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 7,
    type: "machine_offline",
    description: "Máquina ficou offline",
    user: "Sistema",
    machine: "Prensa 03",
    details: "Perda de conexão detectada",
    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 8,
    type: "settings_changed",
    description: "Configurações alteradas",
    user: "coimbra001",
    machine: "-",
    details: "Limites de temperatura atualizados",
    timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 9,
    type: "alert_created",
    description: "Alerta de pressão criado",
    user: "Sistema",
    machine: "Calendário 02",
    details: "Pressão abaixo do limite: 45 bar",
    timestamp: new Date(Date.now() - 10 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 10,
    type: "machine_maintenance",
    description: "Manutenção concluída",
    user: "Carlos Oliveira",
    machine: "Misturador 02",
    details: "Troca de componentes realizada",
    timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
  },
]

export async function GET(request) {
  const searchParams = request.nextUrl.searchParams
  const type = searchParams.get("type")

  let filtered = mockActivities

  if (type && type !== "all") {
    filtered = mockActivities.filter((activity) => activity.type === type)
  }

  return NextResponse.json(filtered)
}
