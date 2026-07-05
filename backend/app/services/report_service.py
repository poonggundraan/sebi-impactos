def generate_compliance_report(company_id: int, db) -> dict:
    from app.models.models import Company, ComplianceTask, Regulation
    
    company = None
    if company_id:
        company = db.query(Company).filter(Company.id == company_id).first()
        
    tasks = db.query(ComplianceTask)
    if company_id:
        tasks = tasks.filter(ComplianceTask.company_id == company_id)
    tasks = tasks.all()
    
    total = len(tasks)
    completed = sum(1 for t in tasks if t.status == 'completed')
    in_progress = sum(1 for t in tasks if t.status == 'in_progress')
    todo = sum(1 for t in tasks if t.status == 'todo')
    
    compliance_pct = (completed / total * 100) if total > 0 else 100.0
    
    upcoming_deadlines = [str(t.due_date) for t in tasks if t.status != 'completed' and t.due_date][:5]
    
    from app.services.ai_service import generate_ai_report
    company_name = company.name if company else 'All Organizations'
    
    return generate_ai_report(company_name, total, completed, compliance_pct, upcoming_deadlines)
