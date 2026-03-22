-- Dados Iniciais para Sistema Pirelli

-- Inserir usuário administrador padrão (senha: admin123)
INSERT INTO users (name, email, password_hash, role) VALUES
('Administrador', 'admin@pirelli.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYzpLaEg5u2', 'admin'),
('Operador Principal', 'operator@pirelli.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYzpLaEg5u2', 'operator'),
('Visualizador', 'viewer@pirelli.com', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYzpLaEg5u2', 'viewer');

-- Inserir máquinas de exemplo
INSERT INTO machines (name, type, location, status, last_reading) VALUES
('Prensa Hidráulica PH-01', 'Prensa', 'Setor A - Linha 1', 'online', NOW()),
('Extrusora EX-02', 'Extrusora', 'Setor B - Linha 2', 'online', NOW()),
('Vulcanizadora VU-03', 'Vulcanizadora', 'Setor C - Linha 3', 'alert', NOW() - INTERVAL '5 minutes'),
('Misturador MX-04', 'Misturador', 'Setor A - Linha 1', 'online', NOW()),
('Cortadora CT-05', 'Cortadora', 'Setor D - Linha 4', 'maintenance', NOW() - INTERVAL '2 hours'),
('Teste de Qualidade TQ-06', 'Teste', 'Setor E - Controle', 'online', NOW());

-- Inserir leituras de sensores recentes
INSERT INTO sensor_readings (machine_id, temperature, pressure, vibration, speed, timestamp) VALUES
-- Máquina 1 - últimas 24 leituras
(1, 75.5, 120.3, 2.1, 1450.0, NOW() - INTERVAL '5 minutes'),
(1, 76.2, 121.1, 2.3, 1455.0, NOW() - INTERVAL '10 minutes'),
(1, 74.8, 119.8, 2.0, 1448.0, NOW() - INTERVAL '15 minutes'),
-- Máquina 2
(2, 185.3, 95.7, 3.2, 850.5, NOW() - INTERVAL '5 minutes'),
(2, 186.1, 96.2, 3.4, 852.0, NOW() - INTERVAL '10 minutes'),
-- Máquina 3 - com temperatura alta
(3, 215.8, 140.5, 5.7, 920.0, NOW() - INTERVAL '3 minutes'),
(3, 218.2, 142.1, 6.1, 925.0, NOW() - INTERVAL '8 minutes'),
-- Máquina 4
(4, 65.2, 80.3, 1.5, 450.0, NOW() - INTERVAL '5 minutes'),
-- Máquina 6
(6, 25.5, 101.3, 0.8, 0.0, NOW() - INTERVAL '5 minutes');

-- Inserir alertas ativos
INSERT INTO alerts (machine_id, type, severity, message, value, threshold, status) VALUES
(3, 'Temperatura Alta', 'critical', 'Temperatura acima do limite crítico na Vulcanizadora VU-03', 218.2, 200.0, 'active'),
(3, 'Vibração Excessiva', 'high', 'Vibração acima do normal na Vulcanizadora VU-03', 6.1, 5.0, 'active'),
(2, 'Pressão Elevada', 'medium', 'Pressão ligeiramente elevada na Extrusora EX-02', 96.2, 95.0, 'acknowledged'),
(5, 'Máquina em Manutenção', 'low', 'Cortadora CT-05 em manutenção preventiva programada', NULL, NULL, 'active');

-- Inserir logs de atividade
INSERT INTO activity_logs (user_id, action, entity_type, entity_id, details) VALUES
(1, 'Login', 'user', 1, 'Usuário admin realizou login no sistema'),
(2, 'Visualizou Máquina', 'machine', 3, 'Operador verificou status da Vulcanizadora VU-03'),
(2, 'Reconheceu Alerta', 'alert', 3, 'Operador reconheceu alerta de pressão na Extrusora EX-02');
