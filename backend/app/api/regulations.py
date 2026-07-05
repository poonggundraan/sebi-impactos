from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
import uuid
from typing import List
import os
import shutil

from app.core.database import get_db
from app.core.config import settings
from app.models.models import Regulation
from app.schemas.schemas import RegulationResponse
from app.services.pdf_service import extract_text_from_file
from app.services.ai_service import parse_regulation

router = APIRouter(prefix="/api/regulations", tags=["Regulations"])

@router.get("/", response_model=List[RegulationResponse])
def get_regulations(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(Regulation).offset(skip).limit(limit).all()

@router.get("/{regulation_id}", response_model=RegulationResponse)
def get_regulation(regulation_id: int, db: Session = Depends(get_db)):
    reg = db.query(Regulation).filter(Regulation.id == regulation_id).first()
    if not reg:
        raise HTTPException(status_code=404, detail="Regulation not found")
    return reg

@router.post("/upload", response_model=RegulationResponse)
def upload_regulation(file: UploadFile = File(...), db: Session = Depends(get_db)):
    file_path = os.path.join(settings.UPLOAD_DIR, file.filename)
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
        
    text = extract_text_from_file(file_path)
    parsed_data = parse_regulation(text)
    
    new_reg = Regulation(
        regulation_number=parsed_data.get('regulation_number'),
        title=parsed_data.get('title'),
        category=parsed_data.get('category'),
        summary=parsed_data.get('summary'),
        full_text=text,
        obligations=parsed_data.get('obligations', []),
        deadlines=parsed_data.get('deadlines', []),
        penalties=parsed_data.get('penalties', []),
        affected_entities=parsed_data.get('affected_entities', []),
        departments=parsed_data.get('departments', []),
        required_documents=parsed_data.get('required_documents', []),
        pdf_path=file_path,
        parsed=True
    )
    
    db.add(new_reg)
    try:
        db.commit()
        db.refresh(new_reg)
    except IntegrityError:
        db.rollback()
        # Handle duplicate regulation_number by appending a unique UUID
        new_reg.regulation_number = f"{new_reg.regulation_number}-{uuid.uuid4().hex[:6]}"
        db.add(new_reg)
        db.commit()
        db.refresh(new_reg)
        
    return new_reg
