"""
Pirelli Machine Monitoring System - FastAPI Backend
API REST para monitoramento de máquinas industriais
"""
from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr
from typing import List, Optional
from datetime import datetime, timedelta
import jwt
import os

# Configurações
SECRET_KEY = os.getenv("JWT_SECRET_KEY", "pirelli-secret-key-change-in-production")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 1440  # 24 horas

app = FastAPI(
    title="Pirelli Machine Monitoring API",
    description="API REST para monitoramento de máquinas industriais",
    version="1.0.0"
)

# CORS - permitir requisições do frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Em produção, especificar domínios
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

security = HTTPBearer()

# ===== MODELS =====

class User(BaseModel):
    id: Optional[int] = None
    name: str
    email: EmailStr
    role: str
    created_at: Optional[datetime] = None

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str
    user: User

class Machine(BaseModel):
    id: Optional[int] = None
    name: str
    type: str
    location: str
    status: str
    last_reading: Optional[datetime] = None
    created_at: Optional[datetime] = None

class MachineCreate(BaseModel):
    name: str
    type: str
    location: str
    status: str = "offline"

class SensorReading(BaseModel):
    id: Optional[int] = None
    machine_id: int
    temperature: Optional[float] = None
    pressure: Optional[float] = None
    vibration: Optional[float] = None
    speed: Optional[float] = None
    timestamp: Optional[datetime] = None

class SensorReadingCreate(BaseModel):
    machine_id: int
    temperature: Optional[float] = None
    pressure: Optional[float] = None
    vibration: Optional[float] = None
    speed: Optional[float] = None

class Alert(BaseModel):
    id: Optional[int] = None
    machine_id: int
    machine_name: Optional[str] = None
    type: str
    severity: str
    message: str
    value: Optional[float] = None
    threshold: Optional[float] = None
    status: str
    created_at: Optional[datetime] = None
    resolved_at: Optional[datetime] = None

class AlertUpdate(BaseModel):
    status: str

class DashboardStats(BaseModel):
    total_machines: int
    online_machines: int
    offline_machines: int
    maintenance_machines: int
    alert_machines: int
    active_alerts: int
    critical_alerts: int

# ===== UTILITIES =====

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token expirado"
        )
    except jwt.JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token inválido"
        )

# ===== ENDPOINTS =====

@app.get("/")
def root():
    return {
        "message": "Pirelli Machine Monitoring API",
        "version": "1.0.0",
        "status": "online"
    }

@app.get("/health")
def health_check():
    return {"status": "healthy", "timestamp": datetime.utcnow()}

# ===== AUTH ENDPOINTS =====

@app.post("/api/auth/login", response_model=Token)
def login(credentials: UserLogin):
    """
    Endpoint de autenticação
    Em produção, verificar hash de senha com bcrypt
    """
    # Simulação - em produção, consultar banco de dados
    if credentials.email == "admin@pirelli.com" and credentials.password == "admin123":
        user = User(
            id=1,
            name="Administrador",
            email=credentials.email,
            role="admin",
            created_at=datetime.utcnow()
        )
        access_token = create_access_token({"sub": user.email, "role": user.role})
        return Token(
            access_token=access_token,
            token_type="bearer",
            user=user
        )
    
    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Credenciais inválidas"
    )

@app.get("/api/auth/me", response_model=User)
def get_current_user(payload: dict = Depends(verify_token)):
    """Retorna dados do usuário autenticado"""
    return User(
        id=1,
        name="Administrador",
        email=payload["sub"],
        role=payload["role"],
        created_at=datetime.utcnow()
    )

# ===== MACHINE ENDPOINTS =====

@app.get("/api/machines", response_model=List[Machine])
def get_machines(payload: dict = Depends(verify_token)):
    """Lista todas as máquinas"""
    # Em produção, consultar banco de dados
    machines = [
        Machine(
            id=1,
            name="Prensa Hidráulica PH-01",
            type="Prensa",
            location="Setor A - Linha 1",
            status="online",
            last_reading=datetime.utcnow() - timedelta(minutes=2)
        ),
        Machine(
            id=2,
            name="Extrusora EX-02",
            type="Extrusora",
            location="Setor B - Linha 2",
            status="online",
            last_reading=datetime.utcnow() - timedelta(minutes=1)
        ),
        Machine(
            id=3,
            name="Vulcanizadora VU-03",
            type="Vulcanizadora",
            location="Setor C - Linha 3",
            status="alert",
            last_reading=datetime.utcnow() - timedelta(minutes=5)
        ),
    ]
    return machines

@app.get("/api/machines/{machine_id}", response_model=Machine)
def get_machine(machine_id: int, payload: dict = Depends(verify_token)):
    """Retorna detalhes de uma máquina"""
    machine = Machine(
        id=machine_id,
        name=f"Máquina {machine_id}",
        type="Prensa",
        location="Setor A",
        status="online",
        last_reading=datetime.utcnow()
    )
    return machine

@app.post("/api/machines", response_model=Machine)
def create_machine(machine: MachineCreate, payload: dict = Depends(verify_token)):
    """Cria uma nova máquina"""
    if payload["role"] not in ["admin", "operator"]:
        raise HTTPException(status_code=403, detail="Permissão negada")
    
    new_machine = Machine(
        id=99,
        **machine.dict(),
        last_reading=None,
        created_at=datetime.utcnow()
    )
    return new_machine

# ===== SENSOR READINGS ENDPOINTS =====

@app.get("/api/readings/{machine_id}", response_model=List[SensorReading])
def get_machine_readings(machine_id: int, limit: int = 50, payload: dict = Depends(verify_token)):
    """Retorna leituras recentes de uma máquina"""
    readings = []
    for i in range(10):
        readings.append(SensorReading(
            id=i,
            machine_id=machine_id,
            temperature=75.0 + i * 0.5,
            pressure=120.0 + i * 0.3,
            vibration=2.0 + i * 0.1,
            speed=1450.0 + i * 5,
            timestamp=datetime.utcnow() - timedelta(minutes=i*5)
        ))
    return readings

@app.post("/api/readings", response_model=SensorReading)
def create_reading(reading: SensorReadingCreate):
    """Recebe leitura de sensor (endpoint para ESP32/IoT)"""
    new_reading = SensorReading(
        id=999,
        **reading.dict(),
        timestamp=datetime.utcnow()
    )
    
    # Verificar se algum valor excede limites e criar alerta
    # Em produção, salvar no banco e processar regras de alerta
    
    return new_reading

# ===== ALERTS ENDPOINTS =====

@app.get("/api/alerts", response_model=List[Alert])
def get_alerts(status: Optional[str] = None, severity: Optional[str] = None, payload: dict = Depends(verify_token)):
    """Lista alertas (com filtros opcionais)"""
    alerts = [
        Alert(
            id=1,
            machine_id=3,
            machine_name="Vulcanizadora VU-03",
            type="Temperatura Alta",
            severity="critical",
            message="Temperatura acima do limite crítico",
            value=218.2,
            threshold=200.0,
            status="active",
            created_at=datetime.utcnow() - timedelta(minutes=10)
        ),
        Alert(
            id=2,
            machine_id=3,
            machine_name="Vulcanizadora VU-03",
            type="Vibração Excessiva",
            severity="high",
            message="Vibração acima do normal",
            value=6.1,
            threshold=5.0,
            status="active",
            created_at=datetime.utcnow() - timedelta(minutes=8)
        ),
    ]
    
    if status:
        alerts = [a for a in alerts if a.status == status]
    if severity:
        alerts = [a for a in alerts if a.severity == severity]
    
    return alerts

@app.patch("/api/alerts/{alert_id}", response_model=Alert)
def update_alert(alert_id: int, update: AlertUpdate, payload: dict = Depends(verify_token)):
    """Atualiza status de um alerta"""
    updated_alert = Alert(
        id=alert_id,
        machine_id=3,
        machine_name="Vulcanizadora VU-03",
        type="Temperatura Alta",
        severity="critical",
        message="Temperatura acima do limite crítico",
        value=218.2,
        threshold=200.0,
        status=update.status,
        created_at=datetime.utcnow() - timedelta(minutes=10),
        resolved_at=datetime.utcnow() if update.status == "resolved" else None
    )
    return updated_alert

# ===== DASHBOARD ENDPOINTS =====

@app.get("/api/dashboard/stats", response_model=DashboardStats)
def get_dashboard_stats(payload: dict = Depends(verify_token)):
    """Retorna estatísticas para o dashboard"""
    stats = DashboardStats(
        total_machines=6,
        online_machines=4,
        offline_machines=0,
        maintenance_machines=1,
        alert_machines=1,
        active_alerts=2,
        critical_alerts=1
    )
    return stats

print("[v0] FastAPI server initialized - Ready to start")
