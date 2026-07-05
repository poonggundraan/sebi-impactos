from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional

from app.core.database import get_db
from app.models.models import Company, ComplianceTask, Regulation
from app.schemas.schemas import CompanyResponse, CompanyTwinResponse
from app.services.ai_service import calculate_compliance_score
import hashlib
from app.services.ai_service import calculate_compliance_score

router = APIRouter(prefix="/api/companies", tags=["Companies"])

@router.get("/", response_model=List[CompanyResponse])
def get_companies(db: Session = Depends(get_db)):
    return db.query(Company).all()

@router.get("/{company_id}", response_model=CompanyResponse)
def get_company(company_id: int, db: Session = Depends(get_db)):
    company = db.query(Company).filter(Company.id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
    return company

@router.get("/{company_id}/twin", response_model=CompanyTwinResponse)
def get_digital_twin(company_id: int, regulation_id: Optional[int] = None, db: Session = Depends(get_db)):
    company = db.query(Company).filter(Company.id == company_id).first()
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")
        
    query = db.query(ComplianceTask).filter(ComplianceTask.company_id == company_id)
    if regulation_id:
        query = query.filter(ComplianceTask.regulation_id == regulation_id)
        
    tasks = query.all()
    
    total = len(tasks)
    completed = sum(1 for t in tasks if t.status == 'completed')
    open_tasks = sum(1 for t in tasks if t.status != 'completed')
    review = sum(1 for t in tasks if t.status == 'review')
    
    upcoming = sorted([t for t in tasks if t.status != 'completed'], key=lambda x: x.due_date)[:5]
    
    from app.services.ai_service import generate_twin_insights
    
    comp_score = calculate_compliance_score(completed, total, 0)
    
    reg_title = "General Compliance"
    if regulation_id:
        reg = db.query(Regulation).filter(Regulation.id == regulation_id).first()
        if reg: reg_title = reg.title
        
    ai_data = generate_twin_insights(company.name, reg_title, total, comp_score, company_id)
    
    return CompanyTwinResponse(
        company=company,
        compliance_pct=comp_score,
        open_tasks=open_tasks,
        completed_tasks=completed,
        upcoming_deadlines=[{"title": t.title, "due_date": str(t.due_date)} for t in upcoming],
        risk_score=company.risk_score,
        missing_documents=[],
        pending_approvals=review,
        audit_readiness=(comp_score + (100 - company.risk_score)) / 2,
        mission_impact=ai_data.get('mission_impact'),
        ai_insights=ai_data.get('ai_insights'),
        ai_recommendations=ai_data.get('ai_recommendations'),
        department_health=ai_data.get('department_health'),
        explainers=ai_data.get('explainers')
    )
