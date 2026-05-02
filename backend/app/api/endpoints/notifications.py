from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.models.project import Project
from app.models.notification import NotificationPreference, NotificationLog
from app.schemas.notification import NotificationPreferenceResponse, NotificationPreferenceBase, NotificationLogResponse
from app.core.notification_service import AlertEngine

router = APIRouter()

@router.get("/{project_id}/notifications/preferences", response_model=NotificationPreferenceResponse)
def get_preferences(project_id: int, db: Session = Depends(get_db)):
    pref = db.query(NotificationPreference).filter(NotificationPreference.project_id == project_id).first()
    if not pref:
        # Create default
        pref = NotificationPreference(project_id=project_id)
        db.add(pref)
        db.commit()
        db.refresh(pref)
    return pref

@router.put("/{project_id}/notifications/preferences", response_model=NotificationPreferenceResponse)
def update_preferences(project_id: int, payload: NotificationPreferenceBase, db: Session = Depends(get_db)):
    pref = db.query(NotificationPreference).filter(NotificationPreference.project_id == project_id).first()
    if not pref:
        pref = NotificationPreference(project_id=project_id)
        db.add(pref)
    
    pref.email_enabled = payload.email_enabled
    pref.slack_enabled = payload.slack_enabled
    pref.in_app_enabled = payload.in_app_enabled
    pref.digest_mode = payload.digest_mode
    pref.slack_webhook_url = payload.slack_webhook_url
    pref.alert_emails = payload.alert_emails
    
    db.commit()
    db.refresh(pref)
    return pref

@router.post("/{project_id}/notifications/trigger-scan")
def trigger_scan(project_id: int, db: Session = Depends(get_db)):
    pref = db.query(NotificationPreference).filter(NotificationPreference.project_id == project_id).first()
    if not pref:
        raise HTTPException(status_code=404, detail="Notification preferences not found. Initialize them first.")
    
    alerts = AlertEngine.trigger_system_scan(db, project_id, pref)
    return {"status": "success", "alerts_generated": len(alerts)}

@router.get("/{project_id}/notifications/logs", response_model=List[NotificationLogResponse])
def get_logs(project_id: int, db: Session = Depends(get_db)):
    logs = db.query(NotificationLog).filter(NotificationLog.project_id == project_id).order_by(NotificationLog.created_at.desc()).limit(50).all()
    return logs
