# Planejamento Técnico de Melhorias - TCC Pirelli

Este documento detalha as alterações técnicas necessárias para implementar as melhorias solicitadas no sistema.

## 1. Controle Administrativo Master (coimbra001)

### Alterações no Backend (API)
- **Modelo de Usuário**: Adicionar campos `permissions` (array de strings), `is_master` (boolean), `impersonated_by` (ID do admin), e `status` (ativo/inativo).
- **Persistência**: Migrar `MOCK_USERS` para um arquivo `lib/users-db.json` para permitir edição/exclusão persistente.
- **Funcionalidade "Assumir Sessão"**:
  - Novo endpoint `POST /api/auth/impersonate` (apenas para `coimbra001`).
  - O token gerado deve conter a flag `impersonated: true` e `original_user_id`.
- **Logs de Auditoria**:
  - Criar `lib/audit-logs.json`.
  - Registrar toda ação administrativa: criação/edição/exclusão de usuários, redefinição de senha e sessões assumidas.

### Alterações no Frontend
- **Página de Usuários**: Implementar modais de criação, edição e exclusão (atualmente são apenas visuais).
- **Botão "Acessar como"**: Adicionar na tabela de usuários para o admin master.
- **Banner de Impersonação**: Mostrar um aviso no topo quando o admin estiver na conta de outro usuário, com botão para "Sair do modo de visualização".

## 2. Monitoramento Elétrico IoT (Tempo Real)

### Alterações no Backend
- **Simulação de Sensores**: Atualizar a rota `/api/machines/[id]/readings` para incluir:
  - `voltage` (Tensão - V)
  - `current` (Corrente - A)
  - `power` (Consumo - kWh)
  - `frequency` (Frequência - Hz)
- **Lógica de Oscilação**: Implementar variações aleatórias realistas e picos controlados para simular falhas.

### Alterações no Frontend
- **Dashboard de Máquina**: Adicionar novos gráficos (Recharts) para Corrente e Tensão.
- **Cards de Status**: Exibir valores em tempo real de Consumo e Tensão.

## 3. Sistema Inteligente de Diagnóstico e Alertas

### Regras de Diagnóstico (Lógica de Cruzamento)
| Condição | Diagnóstico Sugerido | Área do Chamado | Prioridade |
| :--- | :--- | :--- | :--- |
| Corrente Alta + Tensão Normal | Esforço Mecânico / Sobrecarga | Mecânica | Alta |
| Vibração Alta + Corrente Alta | Desgaste de Rolamento / Desalinhamento | Mecânica | Crítica |
| Queda de Tensão (< 210V) | Falha na Rede Elétrica / Instabilidade | Elétrica | Média |
| Corrente Zero + Tensão Normal | Motor Travado ou Circuito Aberto | Elétrica | Crítica |

### Implementação
- **Refatoração da Rota de Alertas**: A lógica em `app/api/alerts/route.js` será expandida para processar esses cruzamentos.
- **Automação**: O sistema verificará as leituras IoT a cada "ciclo" e disparará o alerta/chamado automaticamente se os critérios forem atendidos.

## 4. Indicador de Saúde e Previsão de Falhas

### Cálculo do Health Score
- Baseado em: (Número de alertas recentes) + (Desvios de corrente/tensão) + (Tempo desde última manutenção).
- **Cores**: Verde (>80%), Amarelo (50-80%), Vermelho (<50%).

### Previsão de Falhas
- Analisar tendência de aumento de corrente ou vibração nos últimos 7 dias.
- Sugerir manutenção preventiva se a tendência indicar falha iminente em 48h.

## 5. Cronograma de Implementação
1. **Infra de Dados**: Migrar mocks para arquivos JSON persistentes.
2. **Admin Master**: Implementar permissões e impersonação.
3. **IoT Core**: Adicionar sensores elétricos e lógica de simulação.
4. **Inteligência**: Implementar o motor de regras de diagnóstico.
5. **UI/UX**: Atualizar dashboards e indicadores de saúde.
