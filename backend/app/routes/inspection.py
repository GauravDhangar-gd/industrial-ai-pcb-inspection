from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import List, Optional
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
    
    # Handle case when annotated_filename is None (invalid image)
    if annotated_filename is None:
        annotated_filename = ""
    
    # Save inspection record
    inspection = models.Inspection(
        image_filename=file.filename,
        defect_class=defect_class if defect_class else "unknown",
        confidence=float(confidence) if confidence else 0.0,
        annotated_image=annotated_filename,
        user_id=current_user.id
    )
    db.add(inspection)
    db.commit()
    db.refresh(inspection)
    
    # Return as dict to avoid validation issues
    return {
        "id": inspection.id,
        "defect_class": inspection.defect_class,
        "confidence": float(inspection.confidence),
        "image_filename": inspection.image_filename,
        "annotated_image": inspection.annotated_image if inspection.annotated_image else "",
        "timestamp": inspection.timestamp.isoformat() if inspection.timestamp else None,
        "user_id": inspection.user_id
    }

@router.get("/history")
def get_inspection_history(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user)
):
    """Get inspection history with pagination - handles null values safely"""
    inspections = db.query(models.Inspection)\
        .order_by(desc(models.Inspection.timestamp))\
        .offset(skip)\
        .limit(limit)\
        .all()
    
    # Convert to safe dictionary format (handle None values)
    result = []
    for insp in inspections:
        result.append({
            "id": insp.id,
            "defect_class": insp.defect_class if insp.defect_class else "unknown",
            "confidence": float(insp.confidence) if insp.confidence is not None else 0.0,
            "image_filename": insp.image_filename if insp.image_filename else "",
            "annotated_image": insp.annotated_image if insp.annotated_image else "",
            "timestamp": insp.timestamp.isoformat() if insp.timestamp else None,
            "user_id": insp.user_id
        })
    
    return result

@router.get("/{inspection_id}")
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
    
    return {
        "id": inspection.id,
        "defect_class": inspection.defect_class if inspection.defect_class else "unknown",
        "confidence": float(inspection.confidence) if inspection.confidence is not None else 0.0,
        "image_filename": inspection.image_filename if inspection.image_filename else "",
        "annotated_image": inspection.annotated_image if inspection.annotated_image else "",
        "timestamp": inspection.timestamp.isoformat() if inspection.timestamp else None,
        "user_id": inspection.user_id
    }

@router.get("/stats/summary")
def get_stats_summary(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user)
):
    """Get summary statistics for dashboard"""
    total = db.query(models.Inspection).count()
    
    defect_counts = {}
    for defect in ["missing_track", "short_circuit", "hole_misalignment", "good", "invalid_image", "unknown"]:
        count = db.query(models.Inspection).filter(models.Inspection.defect_class == defect).count()
        if count > 0:
            defect_counts[defect] = count
    
    # Add missing defect types with 0 count for display
    for defect in ["missing_track", "short_circuit", "hole_misalignment", "good"]:
        if defect not in defect_counts:
            defect_counts[defect] = 0
    
    good_count = defect_counts.get("good", 0)
    accuracy = (good_count / total * 100) if total > 0 else 0.0
    
    return {
        "total_inspected": total,
        "defect_counts": defect_counts,
        "accuracy": accuracy
    }