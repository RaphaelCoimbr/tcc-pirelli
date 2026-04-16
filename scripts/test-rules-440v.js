/**
 * Script de Teste para Regras de Monitoramento 440V
 * Valida a lógica de diagnóstico e alertas combinados
 */

const { 
  generateDiagnosis, 
  calculatePower, 
  LIMITS_440V 
} = require('../lib/monitoring-rules-440v.js');

// Mock para CommonJS (se necessário para rodar no Node direto)
if (typeof module !== 'undefined') {
  // Ajustar exports se necessário
}

function runTests() {
  console.log('=== TESTE DE REGRAS DE MONITORAMENTO 440V ===\n');

  const testCases = [
    { name: 'NORMAL', v: 440, i: 50, expectedColor: 'green', expectedAlerts: 0 },
    { name: 'SOBRECARGA LEVE', v: 440, i: 85, expectedColor: 'yellow', expectedAlerts: 1 },
    { name: 'SOBRECARGA CRÍTICA', v: 440, i: 105, expectedColor: 'red', expectedAlerts: 1 },
    { name: 'BAIXA CARGA', v: 440, i: 20, expectedColor: 'blue', expectedAlerts: 1 },
    { name: 'MÁQUINA PARADA', v: 440, i: 10, expectedColor: 'yellow', expectedAlerts: 1 },
    { name: 'QUEDA DE ENERGIA', v: 370, i: 50, expectedColor: 'red', expectedAlerts: 1 },
    { name: 'SOBRETENSÃO', v: 485, i: 50, expectedColor: 'red', expectedAlerts: 1 },
    { name: 'MÁQUINA DESLIGADA', v: 370, i: 5, expectedColor: 'gray', expectedAlerts: 1 },
    { name: 'OSCILAÇÃO TENSÃO (ALERTA)', v: 410, i: 50, expectedColor: 'yellow', expectedAlerts: 1 },
  ];

  let passed = 0;

  testCases.forEach(t => {
    const diag = generateDiagnosis(t.v, t.i);
    const power = calculatePower(t.v, t.i);
    
    console.log(`Teste: ${t.name}`);
    console.log(`- Entrada: ${t.v}V, ${t.i}A`);
    console.log(`- Potência: ${power}kW`);
    console.log(`- Cor: ${diag.overall.color} (Esperado: ${t.expectedColor})`);
    console.log(`- Alertas: ${diag.alerts.length} (Esperado: ${t.expectedAlerts})`);
    
    if (diag.alerts.length > 0) {
      console.log(`- Mensagem: ${diag.alerts[0].message}`);
    }

    const colorMatch = diag.overall.color === t.expectedColor;
    const alertsMatch = diag.alerts.length >= t.expectedAlerts;

    if (colorMatch && alertsMatch) {
      console.log('✅ PASSOU\n');
      passed++;
    } else {
      console.log('❌ FALHOU\n');
    }
  });

  console.log(`Resultado Final: ${passed}/${testCases.length} testes passaram.`);
}

// Pequeno hack para rodar o script que usa ES Modules no Node
// Como o arquivo original usa 'export', vamos ler e converter para CommonJS temporariamente
const fs = require('fs');
const path = require('path');
const rulesPath = path.join(__dirname, '../lib/monitoring-rules-440v.js');
let content = fs.readFileSync(rulesPath, 'utf8');
content = content.replace(/export /g, '');
content += '\nmodule.exports = { generateDiagnosis, calculatePower, LIMITS_440V };';

const tempPath = path.join(__dirname, 'temp-rules.js');
fs.writeFileSync(tempPath, content);

const { generateDiagnosis: genDiag, calculatePower: calcPow, LIMITS_440V: limits } = require('./temp-rules.js');

// Redefinir as funções globais para o teste usar as importadas
global.generateDiagnosis = genDiag;
global.calculatePower = calcPow;
global.LIMITS_440V = limits;

runTests();

// Limpar
fs.unlinkSync(tempPath);
