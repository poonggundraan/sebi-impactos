from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime

from app.core.database import get_db
from app.models.models import Notification
from app.services.scraper import scrape_sebi_circulars

router = APIRouter(prefix="/api/notifications", tags=["Notifications"])

@router.get("/")
def get_notifications(db: Session = Depends(get_db)):
    # Fetch top 20 recent notifications
    notifs = db.query(Notification).order_by(Notification.created_at.desc()).limit(20).all()
    return notifs

@router.put("/{notification_id}/read")
def mark_read(notification_id: int, db: Session = Depends(get_db)):
    notif = db.query(Notification).filter(Notification.id == notification_id).first()
    if notif:
        notif.is_read = True
        db.commit()
    return {"status": "success"}

@router.get("/unread-count")
def get_unread_count(db: Session = Depends(get_db)):
    count = db.query(Notification).filter(Notification.is_read == False).count()
    return {"count": count}

@router.post("/sync-sebi")
def sync_sebi(db: Session = Depends(get_db)):
    circulars = scrape_sebi_circulars(limit=5)
    added = 0
    for circ in circulars:
        # Check if already exists by link
        existing = db.query(Notification).filter(Notification.link == circ["link"]).first()
        if not existing:
            new_notif = Notification(
                title=f"SEBI Update: {circ['date']}",
                message=circ["title"],
                notification_type="sebi_update",
                link=circ["link"],
                is_read=False,
                created_at=datetime.utcnow()
            )
            db.add(new_notif)
            added += 1
            
    if added > 0:
        db.commit()
        
    return {"status": "success", "added": added}
