from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.schemas import PolicySimulatorRequest, PolicySimulatorResponse
from app.services.ai_service import advanced_simulate_policy

router = APIRouter(prefix="/api/policy-simulator", tags=["Policy Impact Simulator"])

@router.post("/simulate", response_model=PolicySimulatorResponse)
def simulate_policy(request: PolicySimulatorRequest, db: Session = Depends(get_db)):
    if not request.regulation_text:
        raise HTTPException(status_code=400, detail="Regulation text is required for simulation.")
        
    result = advanced_simulate_policy(
        reg_text=request.regulation_text,
        industry=request.company_industry,
        size=request.company_size,
        budget=request.compliance_budget,
        employees=request.employees,
        departments=request.departments
    )
    return result
