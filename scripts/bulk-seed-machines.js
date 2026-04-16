const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'lib', 'db-mock.json');

function readDB() {
  if (!fs.existsSync(DB_PATH)) return [];
  const data = fs.readFileSync(DB_PATH, 'utf8');
  return JSON.parse(data);
}

function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

function seed() {
  let machines = readDB();
  
  // Limpar dados existentes para garantir consistência no teste (opcional, mas recomendado para este caso)
  // Se quiser manter os 6 originais, comente a linha abaixo
  // machines = machines.slice(0, 6); 

  let lastId = machines.length > 0 ? Math.max(...machines.map(m => m.id)) : 0;

  console.log(`Iniciando cadastro em massa. ID atual: ${lastId}`);

  // 1. Vulcanizadoras (Linha 0 até Linha 1000)
  console.log("Cadastrando Vulcanizadoras (0-1000)...");
  for (let i = 0; i <= 1000; i++) {
    lastId++;
    machines.push({
      id: lastId,
      name: `Vulcanizadora Linha ${i}`,
      type: "Vulcanizadora",
      location: `Setor Vulcanização - Linha ${i}`,
      status: i % 10 === 0 ? "maintenance" : (i % 5 === 0 ? "alert" : "online"),
      last_reading: new Date().toISOString(),
      manufacturer: "Pirelli Industrial",
      model: "VULC-PRO-1000",
      serial_number: `VULC-L${i}-${Date.now()}`,
      installation_date: "2024-01-01"
    });
  }

  // 2. Bambury (1 até 9)
  console.log("Cadastrando Máquinas Bambury (1-9)...");
  for (let i = 1; i <= 9; i++) {
    lastId++;
    machines.push({
      id: lastId,
      name: `Bambury ${i}`,
      type: "Misturador",
      location: `Setor Mistura - Bambury ${i}`,
      status: "online",
      last_reading: new Date().toISOString(),
      manufacturer: "Pirelli Industrial",
      model: "BAMB-MIX-500",
      serial_number: `BAMB-0${i}-${Date.now()}`,
      installation_date: "2023-12-15"
    });
  }

  writeDB(machines);
  console.log(`Cadastro concluído! Total de máquinas: ${machines.length}`);
}

seed();
