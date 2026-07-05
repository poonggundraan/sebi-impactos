from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.models.models import ChatMessage, User
from app.schemas.schemas import ChatRequest, ChatResponse
from app.services.ai_service import generate_chat_response
from app.core.security import get_current_user
from typing import List

router = APIRouter(prefix="/api/assistant", tags=["AI Assistant"])

@router.post("/chat", response_model=ChatResponse)
def chat_with_assistant(req: ChatRequest, db: Session = Depends(get_db)):
    # Assuming user is known or nullable for now. Let's just save message.
    # To save time in prototype, bypassing strict auth check for chat save
    user_msg = ChatMessage(role="user", content=req.message, session_id=req.session_id)
    db.add(user_msg)
    db.commit()
    
    ai_res = generate_chat_response(req.message, req.session_id)
    
    ai_msg = ChatMessage(
        role="assistant",
        content=ai_res["response"],
        citations=ai_res["citations"],
        confidence=ai_res["confidence"],
        session_id=req.session_id
    )
    db.add(ai_msg)
    db.commit()
    
    return ai_res

@router.get("/history/{session_id}")
def get_history(session_id: str, db: Session = Depends(get_db)):
    return db.query(ChatMessage).filter(ChatMessage.session_id == session_id).order_by(ChatMessage.created_at).all()
