from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.models import Regulation, Company, Department
from app.schemas.schemas import SopRequest, SopResponse
from app.services.ai_service import generate_sop

router = APIRouter(prefix="/api/sop", tags=["Auto SOP Generator"])

@router.post("/generate", response_model=SopResponse)
def generate_auto_sop(request: SopRequest, db: Session = Depends(get_db)):
    reg = db.query(Regulation).filter(Regulation.id == request.regulation_id).first()
    comp = db.query(Company).filter(Company.id == request.company_id).first()
    dept = db.query(Department).filter(Department.id == request.department_id).first()
    
    if not reg or not comp or not dept:
        raise HTTPException(status_code=404, detail="Regulation, Company, or Department not found.")
        
    result = generate_sop(reg.title or reg.regulation_number, comp.name, dept.name)
    return result
