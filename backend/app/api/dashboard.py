from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.models import Regulation, Company, ComplianceTask, Notification
from app.schemas.schemas import DashboardStatsResponse, ChartDataResponse

router = APIRouter(prefix="/api/dashboard", tags=["Dashboard"])

@router.get("/stats", response_model=DashboardStatsResponse)
def get_stats(db: Session = Depends(get_db)):
    active_regulations = db.query(Regulation).filter(Regulation.status == "active").count()
    companies_affected = db.query(Company).filter(Company.is_active == True).count()
    pending_tasks = db.query(ComplianceTask).filter(ComplianceTask.status != "completed").count()
    risk_alerts = db.query(Notification).filter(Notification.notification_type == "risk").count()
    
    # Calculate avg compliance score
    companies = db.query(Company).all()
    avg_score = sum(c.compliance_score for c in companies) / len(companies) if companies else 0
    
    return DashboardStatsResponse(
        active_regulations=active_regulations,
        companies_affected=companies_affected,
        pending_tasks=pending_tasks,
        risk_alerts=risk_alerts,
        compliance_score_avg=avg_score,
        tasks_completed_this_month=15 # Mocked for prototype
    )

@router.get("/charts", response_model=ChartDataResponse)
def get_charts(db: Session = Depends(get_db)):
    # Mocked data for charts
    return ChartDataResponse(
        compliance_trend=[
            {"month": "Jan", "score": 75}, {"month": "Feb", "score": 78},
            {"month": "Mar", "score": 80}, {"month": "Apr", "score": 85}
        ],
        risk_trend=[
            {"month": "Jan", "level": 40}, {"month": "Feb", "level": 35},
            {"month": "Mar", "level": 30}, {"month": "Apr", "level": 20}
        ],
        department_performance=[
            {"department": "Legal", "compliance": 85, "tasks": 25},
            {"department": "Finance", "compliance": 92, "tasks": 18}
        ]
    )

@router.get("/timeline")
def get_timeline(db: Session = Depends(get_db)):
    # Fetch recent regs and tasks
    regs = db.query(Regulation).order_by(Regulation.created_at.desc()).limit(5).all()
    return [{"type": "regulation", "title": r.title, "date": str(r.created_at)} for r in regs]
