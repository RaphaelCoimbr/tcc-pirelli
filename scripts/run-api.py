"""
Script para executar o servidor FastAPI
Uso: python scripts/run-api.py
"""
import subprocess
import sys

def main():
    print("=" * 60)
    print("Pirelli Machine Monitoring API - FastAPI Server")
    print("=" * 60)
    print("\nIniciando servidor...")
    print("Endereço: http://localhost:8000")
    print("Documentação: http://localhost:8000/docs")
    print("\nPressione Ctrl+C para parar\n")
    
    try:
        subprocess.run([
            sys.executable, "-m", "uvicorn",
            "scripts.api.main:app",
            "--reload",
            "--host", "0.0.0.0",
            "--port", "8000"
        ])
    except KeyboardInterrupt:
        print("\n\nServidor encerrado.")

if __name__ == "__main__":
    main()
