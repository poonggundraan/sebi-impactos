import os
from sqlalchemy.orm import Session
from app.core.security import get_password_hash
from app.models.models import User, Company, Regulation, ComplianceTask, Department, GraphNode, GraphEdge
from datetime import datetime, timedelta, date

def seed_db(db: Session):
    if db.query(User).count() > 0:
        return
        
    print("Seeding database...")
    
    # 1. User
    admin = User(email="admin@sebi.gov.in", full_name="Admin", hashed_password=get_password_hash("password"), role="admin", organization="SEBI")
    db.add(admin)
    
    # 2. Companies
    c1 = Company(name="Reliance Industries", registration_number="L17110MH1973PLC019786", company_type="Public", sector="Conglomerate", risk_score=25)
    c2 = Company(name="HDFC Bank", registration_number="L65920MH1994PLC080618", company_type="Public", sector="Finance", risk_score=15)
    db.add_all([c1, c2])
    db.commit()
    
    # 3. Regulations
    r1 = Regulation(
        regulation_number="SEBI/LODR/2015", 
        title="Listing Obligations and Disclosure Requirements",
        category="Listing",
        summary="Regulations regarding listing obligations for all listed entities.",
        status="active"
    )
    db.add(r1)
    db.commit()
    
    # 4. Departments
    d1 = Department(name="Legal", company_id=c1.id, head_name="John Doe", head_email="john@reliance.com")
    d2 = Department(name="Compliance", company_id=c2.id, head_name="Jane Smith", head_email="jane@hdfc.com")
    db.add_all([d1, d2])
    db.commit()
    
    # 5. Tasks
    t1 = ComplianceTask(title="File Q1 Financials", description="Submit Q1 financials to stock exchange.", regulation_id=r1.id, company_id=c1.id, department_id=d1.id, assigned_to="john@reliance.com", status="todo", due_date=date.today() + timedelta(days=15))
    t2 = ComplianceTask(title="Board Meeting Intimation", description="Inform exchange about board meeting.", regulation_id=r1.id, company_id=c2.id, department_id=d2.id, assigned_to="jane@hdfc.com", status="completed", due_date=date.today() - timedelta(days=2), completed_date=date.today() - timedelta(days=2))
    t3 = ComplianceTask(title="Shareholding Pattern", description="Submit quarterly shareholding pattern.", regulation_id=r1.id, company_id=c1.id, department_id=d1.id, assigned_to="john@reliance.com", status="in_progress", due_date=date.today() + timedelta(days=5))
    db.add_all([t1, t2, t3])
    db.commit()
    
    # 6. Graph Nodes
    gn1 = GraphNode(node_type="Regulation", label="LODR 2015")
    gn2 = GraphNode(node_type="Company", label="Reliance Industries")
    gn3 = GraphNode(node_type="Task", label="File Q1 Financials")
    db.add_all([gn1, gn2, gn3])
    db.commit()
    
    # 7. Graph Edges
    ge1 = GraphEdge(source_id=gn2.id, target_id=gn1.id, edge_type="MUST_COMPLY_WITH")
    ge2 = GraphEdge(source_id=gn3.id, target_id=gn1.id, edge_type="DERIVED_FROM")
    ge3 = GraphEdge(source_id=gn2.id, target_id=gn3.id, edge_type="ASSIGNED_TO")
    db.add_all([ge1, ge2, ge3])
    db.commit()
    
    print("Seeding completed.")

if __name__ == "__main__":
    from app.core.database import SessionLocal
    db = SessionLocal()
    seed_db(db)
    db.close()
