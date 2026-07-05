from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.models import Regulation
from app.schemas.schemas import ComparisonRequest, ComparisonResponse
from app.services.ai_service import compare_regulations

router = APIRouter(prefix="/api/comparison", tags=["Comparison Engine"])

@router.post("/analyze", response_model=ComparisonResponse)
def analyze_comparison(request: ComparisonRequest, db: Session = Depends(get_db)):
    text1 = request.reg1_text
    text2 = request.reg2_text
    
    if request.reg1_id:
        reg1 = db.query(Regulation).filter(Regulation.id == request.reg1_id).first()
        if reg1:
            text1 = reg1.full_text or reg1.summary
            
    if request.reg2_id:
        reg2 = db.query(Regulation).filter(Regulation.id == request.reg2_id).first()
        if reg2:
            text2 = reg2.full_text or reg2.summary
            
    if not text1 or not text2:
        raise HTTPException(status_code=400, detail="Both regulations must be provided (either by ID or text).")
        
    result = compare_regulations(text1, text2)
    return result
