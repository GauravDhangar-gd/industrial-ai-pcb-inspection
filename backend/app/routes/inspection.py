from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import List
from .. import schemas, auth, models, ai_model
from ..database import get_db
from ..config import settings
import os
import shutil

router = APIRouter(prefix="/inspection", tags=["inspection"])

@router.post("/upload", response_model=schemas.InspectionOut)
async def upload_image(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user)
):
    # Save uploaded file
    os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
    file_path = os.path.join(settings.UPLOAD_DIR, file.filename)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # Run AI detection
    defect_class, confidence, annotated_filename = ai_model.detect_defects(file_path)
    
    # Save inspection record
    inspection = models.Inspection(
        image_filename=file.filename,
        defect_class=defect_class,
        confidence=confidence,
        annotated_image=annotated_filename,
        user_id=current_user.id
    )
    db.add(inspection)
    db.commit()
    db.refresh(inspection)
    
    return inspection

@router.get("/history", response_model=List[schemas.InspectionOut])
def get_inspection_history(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user)
):
    """Get inspection history with pagination"""
    inspections = db.query(models.Inspection)\
        .order_by(desc(models.Inspection.timestamp))\
        .offset(skip)\
        .limit(limit)\
        .all()
    return inspections

@router.get("/{inspection_id}", response_model=schemas.InspectionOut)
def get_inspection_detail(
    inspection_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user)
):
    """Get single inspection details"""
    inspection = db.query(models.Inspection)\
        .filter(models.Inspection.id == inspection_id)\
        .first()
    if not inspection:
        raise HTTPException(status_code=404, detail="Inspection not found")
    return inspection

@router.get("/stats/summary", response_model=schemas.DashboardStats)
def get_stats_summary(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user)
):
    """Get summary statistics for dashboard"""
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