# 🚀 Guia Rápido - Dashboard Pirelli com Alertas Melhorados

## ⚡ Instalação Rápida

### 1. Instalar Dependências

```bash
cd pirelli-dashboard-js
pnpm install
```

### 2. Iniciar o Servidor

```bash
pnpm dev
```

O servidor estará disponível em: `http://localhost:3000`

---

## 🔐 Login

**Credenciais padrão:**
- Usuário: `admin`
- Senha: `admin123`

---

## 📍 Acessar Página de Alertas

Após o login, clique em **"Alertas"** no menu lateral ou acesse:

```
http://localhost:3000/alerts
```

---

## 🎯 Principais Funcionalidades

### 1️⃣ Visualizar Alertas
- **Lista**: Visualização detalhada (padrão)
- **Grid**: Cards compactos em grade
- Alterne usando os botões no canto superior direito

### 2️⃣ Filtrar Alertas
- **Busca**: Digite no campo de busca
- **Severidade**: Crítico, Alto, Médio, Baixo
- **Status**: Ativo, Reconhecido, Resolvido
- **Máquina**: Selecione uma máquina específica
- **Período**: Hoje, Ontem, Última Semana, Último Mês
- **Ordenar**: Por data, severidade ou prioridade

### 3️⃣ Gerenciar Alertas
- **Reconhecer**: Clique no botão amarelo "Reconhecer"
- **Resolver**: Clique no botão verde "Resolver"

### 4️⃣ Analisar Dados
- Acesse a aba **"Analytics"**
- Visualize:
  - Métricas de performance (MTTR, taxa de resolução, etc.)
  - Alertas recorrentes
  - Gráficos de tendências
  - Distribuição por máquina e horário

### 5️⃣ Exportar Dados
- Acesse a aba **"Exportar"**
- Escolha o formato:
  - **CSV**: Dados tabulares
  - **Excel**: Planilha formatada
  - **PDF**: Relatório completo
- O arquivo será baixado automaticamente

---

## 🎨 Recursos Especiais

### Notificações
- **Ativar/Desativar**: Botão no canto superior direito
- Alertas críticos emitem som e notificação do navegador

### Atualização Automática
- Alertas são atualizados automaticamente a cada 30 segundos
- Não é necessário recarregar a página

### Responsividade
- Interface adaptada para desktop, tablet e mobile
- Teste redimensionando a janela do navegador

---

## 📊 Entendendo as Métricas

### MTTR (Mean Time To Resolve)
Tempo médio para resolver um alerta. Quanto menor, melhor.

### Tempo de Resposta
Tempo médio até reconhecer um alerta. Indica velocidade da equipe.

### Taxa de Resolução
Percentual de alertas resolvidos. Meta: > 80%

### Tendência
Compara últimos 30 dias com período anterior. Mostra se situação está melhorando ou piorando.

### Alertas Recorrentes
Problemas que se repetem. Priorize manutenção preventiva nestes casos.

---

## 🔍 Dicas de Uso

### Para Operadores
1. Mantenha notificações ativas
2. Priorize alertas críticos
3. Reconheça alertas ao iniciar ação
4. Resolva após confirmar correção

### Para Gestores
1. Use a aba Analytics para visão estratégica
2. Identifique alertas recorrentes
3. Exporte relatórios semanalmente
4. Monitore tendências e KPIs

### Para Manutenção
1. Filtre por máquina específica
2. Verifique alertas recorrentes
3. Use histórico para diagnóstico
4. Planeje preventivas baseado em dados

---

## 🐛 Solução de Problemas

### Servidor não inicia
```bash
# Limpar cache e reinstalar
rm -rf .next node_modules
pnpm install
pnpm dev
```

### Alertas não carregam
- Verifique se está logado
- Recarregue a página (F5)
- Limpe o cache do navegador

### Exportação não funciona
- Verifique se há alertas para exportar
- Permita downloads no navegador
- Teste outro formato

---

## 📁 Estrutura de Arquivos

```
pirelli-dashboard-js/
├── app/
│   └── alerts/
│       ├── page.jsx              # Página principal
│       ├── components/           # Componentes da página
│       └── utils/                # Utilitários e funções
├── components/
│   └── ui/                       # Componentes reutilizáveis
├── DOCUMENTACAO_MELHORIAS.md     # Documentação completa
├── GUIA_RAPIDO.md                # Este arquivo
└── package.json                  # Dependências
```

---

## 📞 Suporte

Para dúvidas ou problemas:
1. Consulte a **DOCUMENTACAO_MELHORIAS.md**
2. Verifique os logs do console (F12)
3. Revise as configurações do navegador

---

## ✅ Checklist de Verificação

- [ ] Dependências instaladas (`pnpm install`)
- [ ] Servidor iniciado (`pnpm dev`)
- [ ] Login realizado com sucesso
- [ ] Página de alertas acessível
- [ ] Filtros funcionando
- [ ] Gráficos carregando
- [ ] Exportação testada
- [ ] Notificações ativas

---

*Desenvolvido para máxima produtividade e facilidade de uso!*
