import os
os.environ["PROTOCOL_BUFFERS_PYTHON_IMPLEMENTATION"] = "python"

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import engine, Base

# Import all models to ensure they are registered with SQLAlchemy
from app.models import models

# Import routers
from app.api import auth, dashboard, regulations, compliance, companies, simulator, reports, graph, assistant, search, comparison, policy_simulator, sop, notifications, orchestrator

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="SEBI ImpactOS API",
    description="Backend API for SEBI ImpactOS Regulatory Compliance platform",
    version="1.0.0",
)

# Set up CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(dashboard.router)
app.include_router(regulations.router)
app.include_router(compliance.router)
app.include_router(companies.router)
app.include_router(simulator.router)
app.include_router(reports.router)
app.include_router(graph.router)
app.include_router(assistant.router)
app.include_router(search.router)
app.include_router(comparison.router)
app.include_router(policy_simulator.router)
app.include_router(sop.router)
app.include_router(notifications.router)
app.include_router(orchestrator.router)

@app.get("/")
def read_root():
    return {"message": "Welcome to SEBI ImpactOS API"}
