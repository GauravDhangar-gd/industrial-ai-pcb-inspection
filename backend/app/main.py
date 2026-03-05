from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os
from .routes import auth, inspection, dashboard, report
from .database import engine, Base
from .config import settings
from .routes import user_settings

# Create database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Industrial AI PCB Inspection System")

# CORS for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve uploaded files
os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

# Include routers
app.include_router(auth.router)
app.include_router(inspection.router)
app.include_router(dashboard.router)
app.include_router(report.router)
app.include_router(user_settings.router)

@app.get("/")
def root():
    return {"message": "PCB Inspection API"}

@app.get("/api/health")
def health_check():
    return {"status": "healthy"}