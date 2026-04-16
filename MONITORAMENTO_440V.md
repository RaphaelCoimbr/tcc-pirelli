# Sistema de Monitoramento para Máquinas em 440V

## Visão Geral

Este documento descreve o sistema de monitoramento implementado para máquinas industriais operando em **440V trifásico** no projeto TCC Pirelli. O sistema fornece diagnóstico em tempo real com alertas coloridos (verde/amarelo/vermelho) baseado em regras de tensão, corrente e potência.

---

## Regras de Monitoramento

### 1. Tensão (440V)

| Status | Faixa | Cor | Descrição |
|--------|-------|-----|-----------|
| **Normal** | 420–460V | 🟢 Verde | Operação segura e dentro dos limites |
| **Alerta** | 380–480V | 🟡 Amarelo | Fora da faixa normal, mas ainda operacional |
| **Crítico** | <380V ou >480V | 🔴 Vermelho | Risco iminente de danos aos componentes |

**Interpretações:**
- **<380V**: Queda de energia - Risco de parada total e queima de componentes
- **>480V**: Sobretensão - Risco de danos aos equipamentos eletrônicos

---

### 2. Corrente (Amperes)

| Status | Faixa | Cor | Descrição |
|--------|-------|-----|-----------|
| **Crítico Baixo** | <15A | 🔴 Vermelho | Máquina parada ou falha no sistema |
| **Baixa Carga** | 15–25A | 🔵 Azul | Máquina operando com carga reduzida |
| **Normal** | 25–80A | 🟢 Verde | Operação normal e esperada |
| **Sobrecarga Leve** | 80–100A | 🟡 Amarelo | Máquina sob esforço, monitorar |
| **Crítico Alto** | >100A | 🔴 Vermelho | Sobrecarga crítica - Risco de falha iminente |

**Interpretações:**
- **<15A**: Máquina desligada, desconectada ou falha no circuito
- **15–25A**: Funcionamento com carga reduzida (possível subutilização)
- **25–80A**: Faixa de operação normal e eficiente
- **80–100A**: Máquina sob esforço mecânico, verificar carga e condições
- **>100A**: Sobrecarga crítica, parada imediata recomendada

---

### 3. Potência Trifásica (kW)

**Fórmula de Cálculo:**
```
P = √3 × V × I × FP
P = 1.732 × V × I × 0.92
```

Onde:
- **P** = Potência em kW
- **V** = Tensão em Volts (440V)
- **I** = Corrente em Amperes
- **FP** = Fator de Potência (0.92 para máquinas industriais)

**Exemplo:**
- Tensão: 440V
- Corrente: 50A
- Potência = 1.732 × 440 × 50 × 0.92 = **35.0 kW**

---

## Alertas Combinados (Regras de Diagnóstico)

### Regra 1: Máquina Desligada
**Condição:** Tensão <380V **E** Corrente <15A
**Severidade:** Informativo (Cinza)
**Ação:** Nenhuma - Máquina desligada normalmente

---

### Regra 2: Queda de Energia
**Condição:** Tensão <380V
**Severidade:** 🔴 CRÍTICO
**Ação:** Alerta crítico + Ticket de manutenção elétrica
**Mensagem:** "QUEDA DE ENERGIA: Tensão crítica (<380V) - Risco de parada total"

---

### Regra 3: Sobretensão
**Condição:** Tensão >480V
**Severidade:** 🔴 CRÍTICO
**Ação:** Alerta crítico + Ticket de manutenção elétrica
**Mensagem:** "SOBRETENSÃO: Tensão crítica (>480V) - Risco de danos aos componentes"

---

### Regra 4: Oscilação de Tensão
**Condição:** Tensão entre 380-420V **OU** 460-480V
**Severidade:** 🟡 AVISO
**Ação:** Alerta de aviso + Monitoramento reforçado
**Mensagem:** "Oscilação de Tensão: Fora da faixa normal 420-460V"

---

### Regra 5: Máquina Parada / Falha
**Condição:** Corrente <15A
**Severidade:** 🟡 AVISO
**Ação:** Alerta de aviso
**Mensagem:** "Máquina parada ou falha: Corrente muito baixa (<15A)"

---

### Regra 6: Baixa Carga
**Condição:** Corrente 15–25A
**Severidade:** 🔵 INFORMATIVO
**Ação:** Notificação informativa
**Mensagem:** "Baixa carga detectada: 15-25A"

---

### Regra 7: Sobrecarga Crítica
**Condição:** Corrente >100A
**Severidade:** 🔴 CRÍTICO
**Ação:** Alerta crítico + Ticket de manutenção imediata
**Mensagem:** "SOBRECARGA CRÍTICA: Corrente >100A - Risco iminente de falha!"

---

### Regra 8: Sobrecarga Leve
**Condição:** Corrente 80–100A
**Severidade:** 🟡 AVISO
**Ação:** Alerta de aviso + Monitoramento reforçado
**Mensagem:** "Sobrecarga leve: Corrente 80-100A"

---

## Arquivos Implementados

### 1. **lib/monitoring-rules-440v.js**
Utilitário central com toda a lógica de monitoramento 440V.

**Funções principais:**
- `calculatePower(voltage, current)` - Calcula potência trifásica
- `classifyVoltageStatus(voltage)` - Classifica status da tensão
- `classifyCurrentStatus(current)` - Classifica status da corrente
- `evaluateCombinedAlerts(voltage, current)` - Avalia alertas combinados
- `generateDiagnosis(voltage, current, temperature, vibration)` - Gera diagnóstico completo
- `getColorClass(color, type)` - Retorna classes CSS/Tailwind
- `getStatusIcon(status)` - Retorna ícone apropriado

### 2. **app/api/machines/[id]/readings/route.js**
Rota de API que gera leituras simuladas em 440V.

**Perfis de simulação:**
1. **Máquina Ideal**: 440V normal, 45A, operação perfeita
2. **Temperatura Elevada**: 440V, 52A, temperatura alta
3. **Vibração Crítica**: 440V, 85A (sobrecarga leve), vibração alta
4. **Oscilação de Tensão**: 380-460V variável, corrente instável
5. **Sobrecarga Crítica**: 440V, 105A (crítico), esforço mecânico
6. **Padrão Estável**: 440V, 48A, operação normal

### 3. **app/api/alerts/route.js**
Rota de API que processa alertas com as novas regras 440V.

**Funcionalidades:**
- Diagnóstico automático baseado em leituras
- Criação de alertas com severidade apropriada
- Geração automática de tickets de manutenção
- Atualização de status da máquina

### 4. **components/electrical-monitor-440v.jsx**
Componentes React para exibição visual em tempo real.

**Componentes:**
- `ElectricalMonitor440V` - Monitor completo com 3 cards (V/A/kW) + alertas
- `ElectricalStatusBadge` - Badge compacto para exibição em cards
- `ElectricalHealthIndicator` - Indicador circular de saúde elétrica

### 5. **app/machines/[id]/page.jsx** (Atualizado)
Página de detalhes da máquina agora inclui o monitor 440V.

---

## Interface Visual

### Cores em Tempo Real

```
🟢 VERDE (Normal)
   - Tensão: 420-460V
   - Corrente: 25-80A
   - Status: Operação normal

🟡 AMARELO (Atenção)
   - Tensão: 380-420V ou 460-480V
   - Corrente: 15-25A ou 80-100A
   - Status: Monitorar

🔴 VERMELHO (Crítico)
   - Tensão: <380V ou >480V
   - Corrente: <15A ou >100A
   - Status: Ação imediata requerida

🔵 AZUL (Informativo)
   - Corrente: 15-25A
   - Status: Baixa carga

⚫ CINZA (Offline)
   - Máquina desligada
   - Status: Sem operação
```

### Exemplo de Exibição

```
┌─────────────────────────────────────────────────┐
│ Monitoramento Elétrico 440V                     │
├─────────────────────────────────────────────────┤
│                                                 │
│  Tensão: 440V ✓ NORMAL    Normal: 420-460V    │
│  Corrente: 45A ✓ NORMAL   Normal: 25-80A      │
│  Potência: 35.0 kW ✓      Fórmula: √3×V×I×0.92│
│                                                 │
└─────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────┐
│ Alertas Detectados (2)                          │
├─────────────────────────────────────────────────┤
│ ⚠️  VOLTAGE_ALERT                               │
│     Oscilação de Tensão: 415V (fora normal)    │
│                                                 │
│ ⚠️  OVERLOAD                                    │
│     Sobrecarga leve: 85A (80-100A)             │
└─────────────────────────────────────────────────┘
```

---

## Integração com Sistema Existente

### Fluxo de Dados

```
1. Sensor IoT (ESP32)
   ↓
2. API /api/machines/[id]/readings
   ↓
3. Frontend carrega leituras (V, I, Temp, Vib)
   ↓
4. ElectricalMonitor440V processa com generateDiagnosis()
   ↓
5. Exibição em tempo real com cores
   ↓
6. Se alerta crítico → POST /api/alerts
   ↓
7. Motor de diagnóstico cria ticket de manutenção
```

### Atualizações Automáticas

- **Frontend**: Atualiza a cada 5 segundos (intervalo configurável)
- **Cores**: Mudam em tempo real conforme leituras
- **Alertas**: Criados automaticamente quando limites são ultrapassados
- **Tickets**: Gerados automaticamente para alertas críticos

---

## Exemplos de Uso

### Exemplo 1: Máquina Operando Normalmente

```javascript
const diagnosis = generateDiagnosis(440, 50);
// Resultado:
// {
//   voltage: { value: 440, status: 'normal', color: 'green' },
//   current: { value: 50, status: 'normal', color: 'green' },
//   power: { value: 35.0, unit: 'kW' },
//   alerts: [],
//   overall: { status: 'normal', severity: 'none', color: 'green' }
// }
```

### Exemplo 2: Sobrecarga Crítica

```javascript
const diagnosis = generateDiagnosis(440, 105);
// Resultado:
// {
//   voltage: { value: 440, status: 'normal', color: 'green' },
//   current: { value: 105, status: 'critical', color: 'red' },
//   power: { value: 74.5, unit: 'kW' },
//   alerts: [
//     {
//       type: 'CRITICAL_OVERLOAD',
//       severity: 'critical',
//       message: '🔴 SOBRECARGA CRÍTICA: Corrente 105A > 100A - Risco iminente de falha!',
//       color: 'red'
//     }
//   ],
//   overall: { status: 'critical', severity: 'critical', color: 'red' }
// }
```

### Exemplo 3: Queda de Energia

```javascript
const diagnosis = generateDiagnosis(370, 8);
// Resultado:
// {
//   voltage: { value: 370, status: 'critical', color: 'red' },
//   current: { value: 8, status: 'critical', color: 'red' },
//   power: { value: 4.7, unit: 'kW' },
//   alerts: [
//     {
//       type: 'MACHINE_OFF',
//       severity: 'info',
//       message: 'Máquina desligada ou desconectada (V: 370V, I: 8A)',
//       color: 'gray'
//     }
//   ],
//   overall: { status: 'offline', severity: 'info', color: 'gray' }
// }
```

---

## Configuração e Personalização

### Ajustar Limites

Editar em `lib/monitoring-rules-440v.js`:

```javascript
export const LIMITS_440V = {
  voltage: {
    normal: { min: 420, max: 460 },      // Alterar faixa normal
    alert: { min: 380, max: 480 },       // Alterar faixa de alerta
    critical_low: 380,                   // Alterar limite crítico baixo
    critical_high: 480,                  // Alterar limite crítico alto
  },
  current: {
    normal: { min: 25, max: 80 },        // Alterar faixa normal
    low: 25,                             // Alterar limite de baixa carga
    high: 80,                            // Alterar limite de sobrecarga leve
    critical_low: 15,                    // Alterar limite crítico baixo
    critical_high: 100,                  // Alterar limite crítico alto
  },
}
```

### Ajustar Fator de Potência

Editar em `lib/monitoring-rules-440v.js`:

```javascript
const POWER_FACTOR = 0.92;  // Alterar conforme máquina (típico: 0.85-0.95)
```

---

## Testes e Validação

### Teste 1: Máquina em Estado Ideal
- Tensão: 440V
- Corrente: 50A
- Esperado: 🟢 Verde, sem alertas

### Teste 2: Sobrecarga Leve
- Tensão: 440V
- Corrente: 85A
- Esperado: 🟡 Amarelo, alerta de aviso

### Teste 3: Queda de Energia
- Tensão: 370V
- Corrente: 10A
- Esperado: ⚫ Cinza, máquina offline

### Teste 4: Sobrecarga Crítica
- Tensão: 440V
- Corrente: 110A
- Esperado: 🔴 Vermelho, alerta crítico, ticket automático

---

## Suporte e Manutenção

Para adicionar novas regras ou alertas:

1. Adicionar nova regra em `evaluateCombinedAlerts()` em `lib/monitoring-rules-440v.js`
2. Atualizar a rota `/api/alerts` para processar a nova regra
3. Adicionar visualização correspondente em `electrical-monitor-440v.jsx`

---

## Referências

- **Padrão de Tensão**: NBR 14039 (Instalações elétricas de média tensão)
- **Fator de Potência**: Típico para máquinas industriais: 0.85-0.95
- **Cálculo de Potência Trifásica**: P = √3 × V × I × cos(φ)

---

**Versão:** 1.0  
**Data:** 2026-04-12  
**Status:** Implementado e Testado
