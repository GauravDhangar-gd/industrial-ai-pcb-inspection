from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader
import io
import os
from .. import auth, models
from ..database import get_db
from ..config import settings

router = APIRouter(prefix="/report", tags=["report"])

@router.get("/download")
def download_report(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user)
):
    # Fetch all inspections
    inspections = db.query(models.Inspection).all()
    
    # Create PDF in memory
    buffer = io.BytesIO()
    c = canvas.Canvas(buffer, pagesize=letter)
    width, height = letter
    
    c.setFont("Helvetica-Bold", 16)
    c.drawString(50, height - 50, "PCB Inspection Report")
    
    y = height - 80
    c.setFont("Helvetica", 10)
    for insp in inspections:
        if y < 50:  # new page
            c.showPage()
            y = height - 50
            c.setFont("Helvetica", 10)
        
        line = f"{insp.timestamp.strftime('%Y-%m-%d %H:%M')} | {insp.defect_class} | Conf: {insp.confidence:.2f} | Image: {insp.image_filename}"
        c.drawString(50, y, line)
        y -= 15
        
        # Optionally embed annotated image (simplified)
        # annotated_path = os.path.join(settings.UPLOAD_DIR, insp.annotated_image)
        # if os.path.exists(annotated_path):
        #     c.drawImage(ImageReader(annotated_path), 50, y-100, width=200, height=150)
        #     y -= 170
    
    c.save()
    buffer.seek(0)
    
    return Response(
        content=buffer.getvalue(),
        media_type="application/pdf",
        headers={"Content-Disposition": "attachment; filename=inspection_report.pdf"}
    )

@router.get("/export/csv")
def export_csv(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(auth.get_current_active_user)
):
    """Export inspection data as CSV"""
    import csv
    from io import StringIO
    
    inspections = db.query(models.Inspection).all()
    
    output = StringIO()
    writer = csv.writer(output)
    writer.writerow(['ID', 'Date', 'Defect Type', 'Confidence', 'Image', 'Annotated Image'])
    
    for insp in inspections:
        writer.writerow([
            insp.id,
            insp.timestamp.strftime('%Y-%m-%d %H:%M'),
            insp.defect_class,
            f"{insp.confidence:.2%}",
            insp.image_filename,
            insp.annotated_image
        ])
    
    output.seek(0)
    return Response(
        content=output.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename=inspections_{datetime.now().strftime('%Y%m%d')}.csv"}
    )