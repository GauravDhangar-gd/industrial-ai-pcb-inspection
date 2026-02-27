from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func, extract
from datetime import datetime, timedelta
from typing import List, Optional
from .. import schemas, auth, models
from ..database import get_db

router = APIRouter(prefix="/dashboard", tags=["dashboard"])

@router.get("/stats", response_model=schemas.DashboardStats)
def get_stats(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user)
):
    total = db.query(models.Inspection).count()
    
    defect_counts = {}
    for defect in ["missing_track", "short_circuit", "hole_misalignment", "good"]:
        count = db.query(models.Inspection).filter(models.Inspection.defect_class == defect).count()
        defect_counts[defect] = count
    
    good_count = defect_counts.get("good", 0)
    accuracy = (good_count / total * 100) if total > 0 else 0.0
    
    return schemas.DashboardStats(
        total_inspected=total,
        defect_counts=defect_counts,
        accuracy=accuracy
    )

@router.get("/trends")
def get_trends(
    days: int = 7,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user)
):
    """Get inspection trends for the last N days"""
    end_date = datetime.now()
    start_date = end_date - timedelta(days=days)
    
    results = db.query(
        extract('day', models.Inspection.timestamp).label('day'),
        func.count().label('count'),
        models.Inspection.defect_class
    ).filter(
        models.Inspection.timestamp >= start_date
    ).group_by(
        extract('day', models.Inspection.timestamp),
        models.Inspection.defect_class
    ).all()
    
    return results