from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.models import Company, Regulation
from app.schemas.schemas import SimulatorRequest, SimulatorResponse
from app.services.ai_service import simulate_impact

router = APIRouter(prefix="/api/simulator", tags=["Simulator"])

@router.post("/analyze", response_model=SimulatorResponse)
def analyze_impact(request: SimulatorRequest, db: Session = Depends(get_db)):
    companies = db.query(Company).filter(Company.is_active == True).all()
    company_dicts = [{"id": c.id, "name": c.name, "sector": c.sector} for c in companies]
    
    reg_text = request.regulation_text
    if request.regulation_id:
        reg = db.query(Regulation).filter(Regulation.id == request.regulation_id).first()
        if not reg:
            raise HTTPException(status_code=404, detail="Regulation not found")
        reg_text = reg.full_text
        
    if not reg_text:
        raise HTTPException(status_code=400, detail="Either regulation_text or regulation_id must be provided")
        
    result = simulate_impact(reg_text, company_dicts)
    return result
