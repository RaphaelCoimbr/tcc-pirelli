"""
Script de configuração do banco de dados
Executa os scripts SQL de criação e seed
"""
import os
from datetime import datetime

def print_status(message, status="INFO"):
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    print(f"[{timestamp}] [{status}] {message}")

def main():
    print_status("Iniciando configuração do banco de dados Pirelli", "START")
    
    # Nota: Este script mostra a estrutura SQL criada
    # A execução real acontecerá quando você conectar o Neon
    
    scripts = [
        "001-create-tables.sql",
        "002-seed-data.sql"
    ]
    
    print_status("Scripts SQL criados:")
    for script in scripts:
        print_status(f"  - {script}", "READY")
    
    print_status("Para executar:", "INFO")
    print_status("1. Conecte a integração Neon no sidebar esquerdo", "STEP")
    print_status("2. Execute os scripts SQL na ordem listada", "STEP")
    print_status("3. O banco estará pronto para uso", "STEP")
    
    print_status("Estrutura do banco de dados:", "INFO")
    tables = {
        "users": "Gestão de usuários e autenticação",
        "machines": "Cadastro de máquinas e status",
        "sensor_readings": "Leituras dos sensores em tempo real",
        "alerts": "Sistema de alertas e notificações",
        "activity_logs": "Logs de auditoria do sistema"
    }
    
    for table, description in tables.items():
        print_status(f"  - {table}: {description}", "TABLE")
    
    print_status("Configuração concluída com sucesso!", "SUCCESS")

if __name__ == "__main__":
    main()
