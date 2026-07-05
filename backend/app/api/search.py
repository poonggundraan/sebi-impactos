from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.models import Regulation, ComplianceTask

router = APIRouter(prefix="/api/search", tags=["Search"])

@router.get("/")
def global_search(q: str, db: Session = Depends(get_db)):
    # Basic keyword search for prototype
    regs = db.query(Regulation).filter(Regulation.title.ilike(f"%{q}%") | Regulation.regulation_number.ilike(f"%{q}%")).limit(5).all()
    tasks = db.query(ComplianceTask).filter(ComplianceTask.title.ilike(f"%{q}%")).limit(5).all()
    
    results = []
    for r in regs:
        results.append({
            "type": "Regulation",
            "id": r.id,
            "title": r.regulation_number,
            "subtitle": r.title,
            "relevance": 0.9
        })
    for t in tasks:
        results.append({
            "type": "Task",
            "id": t.id,
            "title": t.title,
            "subtitle": t.status,
            "relevance": 0.8
        })
    return {"results": results}
