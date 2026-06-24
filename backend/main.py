from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

load_dotenv()

app = FastAPI(title="Treasury AI API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

from routers import cash, forecast, agent, reconciliation, investments, powerbi

app.include_router(cash.router, prefix="/api/cash", tags=["cash"])
app.include_router(forecast.router, prefix="/api/forecast", tags=["forecast"])
app.include_router(agent.router, prefix="/api/agent", tags=["agent"])
app.include_router(reconciliation.router, prefix="/api/reconciliation", tags=["reconciliation"])
app.include_router(investments.router, prefix="/api/investments", tags=["investments"])
app.include_router(powerbi.router, prefix="/api/powerbi", tags=["powerbi"])

@app.get("/api/health")
def health_check():
    return {"status": "healthy", "version": "1.0.0"}
