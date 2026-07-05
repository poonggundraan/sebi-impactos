from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime

from app.core.database import get_db
from app.models.models import ComplianceTask, Regulation, Company
from app.schemas.schemas import TaskResponse, TaskCreate, TaskUpdate

router = APIRouter(prefix="/api/compliance", tags=["Compliance"])

@router.get("/tasks", response_model=List[TaskResponse])
def get_tasks(skip: int = 0, limit: int = 100, status: str = None, db: Session = Depends(get_db)):
    query = db.query(ComplianceTask)
    if status:
        query = query.filter(ComplianceTask.status == status)
    return query.offset(skip).limit(limit).all()

@router.post("/tasks", response_model=TaskResponse)
def create_task(task: TaskCreate, db: Session = Depends(get_db)):
    db_task = ComplianceTask(**task.model_dump())
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    return db_task

@router.put("/tasks/{task_id}", response_model=TaskResponse)
def update_task(task_id: int, task_update: TaskUpdate, db: Session = Depends(get_db)):
    db_task = db.query(ComplianceTask).filter(ComplianceTask.id == task_id).first()
    if not db_task:
        raise HTTPException(status_code=404, detail="Task not found")
        
    update_data = task_update.model_dump(exclude_unset=True)
    if 'status' in update_data and update_data['status'] == 'completed':
        update_data['completed_date'] = datetime.utcnow().date()
        
    for key, value in update_data.items():
        setattr(db_task, key, value)
        
    db.commit()
    db.refresh(db_task)
    return db_task

@router.get("/kanban")
def get_kanban(db: Session = Depends(get_db)):
    tasks = db.query(ComplianceTask).all()
    # Serialize tasks to dicts using model_dump
    tasks_dicts = [TaskResponse.model_validate(t).model_dump(mode='json') for t in tasks]
    return {
        "todo": [t for t in tasks_dicts if t['status'] == 'todo'],
        "in_progress": [t for t in tasks_dicts if t['status'] == 'in_progress'],
        "review": [t for t in tasks_dicts if t['status'] == 'review'],
        "completed": [t for t in tasks_dicts if t['status'] == 'completed']
    }
