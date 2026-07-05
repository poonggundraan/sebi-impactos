from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.models.models import Report
from app.schemas.schemas import ReportRequest, ReportResponse
from app.services.report_service import generate_compliance_report

router = APIRouter(prefix="/api/reports", tags=["Reports"])

@router.post("/generate", response_model=ReportResponse)
def create_report(req: ReportRequest, db: Session = Depends(get_db)):
    content = generate_compliance_report(req.company_id, db)
    
    new_report = Report(
        title=req.title,
        report_type=req.report_type,
        company_id=req.company_id,
        content=content,
        status="ready"
    )
    db.add(new_report)
    db.commit()
    db.refresh(new_report)
    
    return new_report

@router.get("/", response_model=List[ReportResponse])
def get_reports(db: Session = Depends(get_db)):
    return db.query(Report).order_by(Report.created_at.desc()).all()

@router.get("/{report_id}/download")
def download_report(report_id: int, db: Session = Depends(get_db)):
    report = db.query(Report).filter(Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    return report.content
