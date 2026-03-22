# 📦 Instruções de Instalação e Execução

## 🚀 Como Rodar o Projeto no Visual Studio Code

### 1️⃣ **Pré-requisitos**

Antes de começar, certifique-se de ter instalado:

- **Node.js** (versão 18 ou superior) - [Download aqui](https://nodejs.org/)
- **Visual Studio Code** - [Download aqui](https://code.visualstudio.com/)
- **Git** (opcional) - [Download aqui](https://git-scm.com/)

---

### 2️⃣ **Instalação do Projeto**

#### **Opção A: Usando o arquivo ZIP**

1. Extraia o arquivo `pirelli-dashboard-melhorado.zip`
2. Abra o Visual Studio Code
3. Clique em `File > Open Folder`
4. Selecione a pasta `v0-pirelli-dashboard-main`

#### **Opção B: Via linha de comando**

```bash
# Extrair o arquivo
unzip pirelli-dashboard-melhorado.zip

# Entrar na pasta do projeto
cd v0-pirelli-dashboard-main

# Abrir no VS Code
code .
```

---

### 3️⃣ **Instalar Dependências**

Abra o terminal integrado no VS Code (`Ctrl + '` ou `View > Terminal`) e execute:

#### **Usando npm:**
```bash
npm install
```

#### **Usando pnpm (recomendado - mais rápido):**
```bash
# Instalar pnpm globalmente (se não tiver)
npm install -g pnpm

# Instalar dependências
pnpm install
```

#### **Usando yarn:**
```bash
yarn install
```

---

### 4️⃣ **Executar o Projeto**

No terminal do VS Code, execute:

#### **Usando npm:**
```bash
npm run dev
```

#### **Usando pnpm:**
```bash
pnpm dev
```

#### **Usando yarn:**
```bash
yarn dev
```

---

### 5️⃣ **Acessar o Sistema**

Após executar o comando acima, você verá uma mensagem como:

```
▲ Next.js 16.0.7 (Turbopack)
- Local:        http://localhost:3000
- Network:      http://192.168.x.x:3000

✓ Ready in 690ms
```

**Abra seu navegador e acesse:** `http://localhost:3000`

---

### 6️⃣ **Login no Sistema**

Use as seguintes credenciais:

- **Login:** `coimbra001`
- **Senha:** `Deuslindo12@`

---

## 🎯 Estrutura do Projeto

```
v0-pirelli-dashboard-main/
├── app/                    # Páginas e rotas da aplicação
│   ├── alerts/            # ✨ Página de alertas (MELHORADA)
│   ├── dashboard/         # Dashboard principal
│   ├── api/               # API Routes do Next.js
│   │   └── alerts/        # ✨ API de alertas (CORRIGIDA)
│   └── globals.css        # ✨ Estilos globais (MELHORADOS)
├── components/            # Componentes React
│   ├── alerts-widget.tsx  # ✨ Widget de alertas (MELHORADO)
│   └── ui/                # Componentes de UI
├── lib/                   # Utilitários e helpers
├── public/                # Arquivos estáticos
├── package.json           # Dependências do projeto
└── README.md              # Documentação original
```

---

## 🔧 Scripts Disponíveis

```bash
# Executar em modo desenvolvimento
npm run dev

# Criar build de produção
npm run build

# Executar build de produção
npm start

# Verificar erros de lint
npm run lint
```

---

## ✨ Principais Melhorias Implementadas

### 1. **Sistema de Alertas Corrigido**
- ✅ Problema de severidade resolvido
- ✅ 8 alertas variados com dados completos
- ✅ Valores, thresholds e diferenças calculadas

### 2. **Notificações Inteligentes**
- 🔔 Alerta sonoro para alertas críticos
- 📢 Notificações do navegador
- 🔄 Atualização automática a cada 30s

### 3. **Interface Aprimorada**
- 🎨 Animações de pulsação para alertas críticos
- 💫 Transições suaves
- 📊 Cards de estatísticas melhorados
- 🎯 Filtros funcionais

### 4. **Widget de Alertas**
- 📈 Contadores de alertas críticos e altos
- 🔴 Badge pulsante para alertas críticos
- 📝 Limitação a 5 alertas mais recentes
- 🔗 Botão "Ver todos"

---

## 🎨 Tema Pirelli

O sistema utiliza as cores oficiais da Pirelli:

- **Vermelho Pirelli:** `#E4002B` (cor primária)
- **Preto:** `#000000` (fundo)
- **Cinza Escuro:** `#1a1a1a` (cards)
- **Cinza Médio:** `#2d2d2d` (elementos)

---

## 🐛 Resolução de Problemas

### **Erro: "Cannot find module"**
```bash
# Limpar cache e reinstalar
rm -rf node_modules
rm package-lock.json  # ou pnpm-lock.yaml
npm install  # ou pnpm install
```

### **Erro: "Port 3000 is already in use"**
```bash
# Usar outra porta
PORT=3001 npm run dev
```

### **Página em branco ou erro 404**
```bash
# Limpar cache do Next.js
rm -rf .next
npm run dev
```

### **Notificações não funcionam**
- Permita notificações no navegador quando solicitado
- Verifique as configurações de notificações do seu navegador

---

## 📱 Funcionalidades do Sistema

### **Dashboard**
- Visão geral de todas as máquinas
- Cards de estatísticas em tempo real
- Lista de máquinas com status
- Widget de alertas ativos

### **Alertas**
- Lista completa de alertas
- Filtros por severidade e status
- Ações: Reconhecer e Resolver
- Notificações sonoras e visuais
- Contadores por tipo

### **Máquinas**
- Lista de todas as máquinas
- Detalhes individuais
- Gráficos de sensores
- Histórico de leituras

### **Assistente IA**
- Chat interativo
- Análise de dados
- Recomendações

### **Mensagens**
- Comunicação com equipe
- Mensagens urgentes
- Histórico completo

### **Usuários**
- Gestão de operadores
- Controle de permissões

### **Relatórios**
- Gráficos de performance
- Análise de eficiência
- Distribuição de alertas

### **Histórico**
- Log de atividades
- Filtros por tipo
- Estatísticas de eventos

---

## 🔐 Credenciais de Teste

**Usuário Admin:**
- Login: `coimbra001`
- Senha: `Deuslindo12@`

---

## 📞 Suporte

Se encontrar algum problema:

1. Verifique se todas as dependências foram instaladas
2. Certifique-se de estar usando Node.js 18+
3. Limpe o cache e reinstale as dependências
4. Verifique se a porta 3000 está disponível

---

## 🎯 Próximos Passos

Após testar o sistema, você pode:

1. **Integrar com banco de dados real** (PostgreSQL/Neon)
2. **Conectar com dispositivos IoT** (ESP32)
3. **Adicionar autenticação real** (JWT com backend)
4. **Implementar WebSockets** para atualizações em tempo real
5. **Deploy em produção** (Vercel, AWS, etc.)

---

## 📝 Notas Importantes

- Os dados são mockados (simulados) para demonstração
- As APIs são Next.js API Routes (sem backend externo)
- A autenticação é simulada (sem validação real)
- Para produção, configure um banco de dados real

---

**Desenvolvido com ❤️ para Pirelli**

*Sistema de Monitoramento Industrial - Dashboard v2.0*

**Melhorias implementadas por:** Manus AI Assistant
**Data:** Dezembro 2024
