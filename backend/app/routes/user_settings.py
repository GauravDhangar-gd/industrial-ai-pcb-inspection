from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import auth, models
from ..database import get_db
from pydantic import BaseModel
from typing import Optional

router = APIRouter(prefix="/settings", tags=["settings"])

class SettingsUpdate(BaseModel):
    confidence_threshold: Optional[float] = None
    auto_save: Optional[bool] = None
    notifications: Optional[bool] = None
    theme: Optional[str] = None
    language: Optional[str] = None

@router.post("/update")
async def update_settings(
    settings: SettingsUpdate,
    current_user: models.User = Depends(auth.get_current_active_user)
):
    # In a real app, you'd save to database
    # For now, just return success
    return {"message": "Settings updated successfully", "settings": settings}

@router.get("/get")
async def get_settings(
    current_user: models.User = Depends(auth.get_current_active_user)
):
    # Return default settings
    return {
        "confidence_threshold": 0.5,
        "auto_save": True,
        "notifications": True,
        "theme": "light",
        "language": "en"
    }