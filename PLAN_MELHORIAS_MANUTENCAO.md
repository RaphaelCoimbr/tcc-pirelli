# Plano de Melhorias: Organização por Área Técnica

## 1. Backend e Dados
- **Campo `tipo_area`**: Adicionar o campo `tipo_area` (valores: `elétrica` ou `mecânica`) em todos os chamados.
- **Migração de Dados**: Atualizar `lib/maintenance-db.json` e `lib/maintenance-history.json` para incluir o campo nos registros existentes.
- **Validação no POST**: Alterar `app/api/maintenance/route.js` para exigir `tipo_area` na criação manual.
- **Chamados Automáticos**: Alterar `app/api/alerts/route.js` para atribuir uma área padrão (ex: `mecânica` para vibração/pressão, `elétrica` para temperatura/sensores) ou baseada no tipo de alerta.
- **Estatísticas do Dashboard**: Alterar `app/api/dashboard/stats/route.js` para incluir contadores `maintenance_electrical` e `maintenance_mechanical`.

## 2. Frontend (Interface)
- **Página de Manutenção (`app/maintenance/page.jsx`)**:
    - Adicionar sub-abas dentro da aba "Ativos": "Todos", "Elétrica", "Mecânica".
    - Implementar filtragem baseada na aba selecionada.
    - Adicionar ícones visuais nos cards: ⚡ para Elétrica, 🔧 para Mecânica.
    - Adicionar cores diferenciadas na borda esquerda dos cards.
- **Criação de Chamado**:
    - Como não há um modal de criação manual visível na página de manutenção (apenas via API ou alertas), vou adicionar um botão "Novo Chamado" com um modal que obriga a escolha da área.
- **Dashboard (`app/machines/page.jsx`)**:
    - Adicionar novos `StatsCard` ou atualizar o existente para mostrar a divisão por área.

## 3. Sincronização
- Garantir que ao resolver um chamado, o campo `tipo_area` seja preservado no histórico.
- Atualizar o `apiClient` se necessário (embora o `request` genérico já suporte novos campos).
