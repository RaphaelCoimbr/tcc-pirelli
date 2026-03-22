# 🏭 Sistema de Monitoramento Industrial Pirelli

Sistema completo de monitoramento de máquinas industriais com dashboard em tempo real, assistente IA e comunicação integrada.

## 🚀 Link para Teste (Vercel)
**Acesse o sistema aqui:** [https://tccquase-pronto-main-kdwacbfpy-joaozinfreitas32-8441s-projects.vercel.app](https://tccquase-pronto-main-kdwacbfpy-joaozinfreitas32-8441s-projects.vercel.app)

## 🔐 Credenciais de Acesso
**Login:** `coimbra001`  
**Senha:** `Deuslindo12@`

---

## 📋 Funcionalidades

### ✅ Dashboard Principal
- Visão geral de todas as máquinas em tempo real
- Cards de estatísticas com métricas operacionais
- Lista de alertas ativos e críticos
- Atualização automática a cada 30 segundos

### 🔧 Gestão de Máquinas
- Lista completa de todas as máquinas
- Busca e filtros avançados
- Detalhes individuais de cada máquina com:
  - Leituras em tempo real (temperatura, pressão, vibração, velocidade)
  - Gráficos históricos de sensores
  - Status operacional

### ⚠️ Sistema de Alertas
- Monitoramento de alertas críticos, warnings e informativos
- Filtros por severidade e status
- Ações de reconhecer e resolver alertas
- Notificações em tempo real

### 🤖 Assistente IA
- Análise inteligente de dados das máquinas
- Previsão de necessidade de manutenção
- Recomendações de otimização de produção
- Diagnóstico automático de problemas
- Interface de chat interativa

### 💬 Sistema de Mensagens
- Comunicação direta com equipe elétrica
- Marcação de mensagens urgentes
- Histórico completo de conversas
- Tempo médio de resposta

### 👥 Gestão de Usuários
- Cadastro e gerenciamento de operadores
- Controle de permissões por perfil
- Listagem com busca

### 📊 Relatórios
- Gráficos de performance das máquinas
- Análise de eficiência operacional
- Distribuição de alertas por tipo
- Exportação de dados

### 📜 Histórico
- Log completo de todas as atividades
- Filtros por tipo de evento
- Estatísticas de eventos

## 🎨 Design
O sistema utiliza o tema oficial da Pirelli:
- **Vermelho Pirelli:** #E4002B (cor primária)
- **Preto:** #000000 (fundo)
- **Cinza Escuro:** #1a1a1a (cards e elementos)

## 🛠️ Tecnologias
- **Frontend:** Next.js 16 + React 19
- **UI:** Tailwind CSS v4 + shadcn/ui
- **Gráficos:** Recharts
- **API:** Next.js API Routes
- **Autenticação:** JWT
- **Banco de Dados:** PostgreSQL (Neon) - estrutura completa em `/scripts`

## 📁 Estrutura do Projeto
```
├── app/
│   ├── dashboard/          # Dashboard principal
│   ├── machines/           # Gestão de máquinas
│   │   └── [id]/          # Detalhes da máquina
│   ├── alerts/            # Sistema de alertas
│   ├── ai-assistant/      # Assistente IA
│   ├── messages/          # Mensagens para elétrica
│   ├── users/             # Gestão de usuários
│   ├── reports/           # Relatórios
│   ├── history/           # Histórico de atividades
│   ├── settings/          # Configurações
│   ├── login/             # Autenticação
│   └── api/               # API Routes
├── components/            # Componentes React
├── lib/                   # Utilitários e helpers
└── scripts/               # Scripts de banco de dados
```

## 🔌 API Endpoints
### Autenticação
- `POST /api/auth/login` - Login do usuário
- `GET /api/auth/me` - Dados do usuário autenticado

### Dashboard
- `GET /api/dashboard/stats` - Estatísticas gerais

### Máquinas
- `GET /api/machines` - Lista todas as máquinas
- `GET /api/machines/[id]` - Detalhes de uma máquina
- `GET /api/readings/[machineId]` - Leituras dos sensores

### Alertas
- `GET /api/alerts?status={status}` - Lista alertas
- `PATCH /api/alerts/[id]` - Atualiza status do alerta

### Usuários
- `GET /api/users` - Lista usuários

### Relatórios
- `GET /api/reports/performance` - Dados de performance
- `GET /api/reports/alerts` - Distribuição de alertas

### Histórico
- `GET /api/history` - Log de atividades

## 🗄️ Banco de Dados
Estrutura SQL completa disponível em `/scripts`:
1. `001-create-tables.sql` - Criação de tabelas
2. `002-seed-data.sql` - Dados iniciais
3. `setup-database.py` - Script de configuração Python

**Tabelas:**
- `users` - Usuários do sistema
- `machines` - Máquinas cadastradas
- `sensor_readings` - Leituras dos sensores
- `alerts` - Alertas do sistema
- `activity_log` - Log de atividades

## 🚀 Como Usar
1. **Acesse o sistema** com as credenciais fornecidas
2. **Dashboard:** Visualize o status geral
3. **Máquinas:** Clique em qualquer máquina para ver detalhes e gráficos
4. **Assistente IA:** Faça perguntas sobre otimização e análises
5. **Mensagens:** Comunique-se com a equipe elétrica
6. **Relatórios:** Gere análises de performance

## 🔄 Integração com ESP32/IoT
O sistema está preparado para receber dados de dispositivos IoT via API REST:
```javascript
// Exemplo de envio de dados do ESP32
POST /api/readings
{
  "machine_id": 1,
  "temperature": 75.5,
  "pressure": 45.2,
  "vibration": 3.1,
  "speed": 1450
}
```

## 📝 Instalação para Produção
Para deploy em produção:
1. Configure banco de dados PostgreSQL (Neon recomendado)
2. Execute os scripts SQL em `/scripts`
3. Configure variáveis de ambiente
4. Deploy na Vercel usando o botão **Publish**

## 💡 Recursos do Assistente IA
O assistente pode ajudar com:
- Análise de alertas críticos
- Status geral das máquinas
- Previsão de manutenções
- Otimização de produção
- Diagnóstico de problemas
- Geração de relatórios

## 📞 Suporte
Sistema desenvolvido para Pirelli com as melhores práticas de desenvolvimento web moderno.
