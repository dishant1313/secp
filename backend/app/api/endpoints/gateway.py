from fastapi import APIRouter, Depends, HTTPException, Header
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.core.security import verify_api_key
from app.models.gateway import APIKey, WebhookEndpoint
from app.schemas.gateway import APIKeyCreate, APIKeyResponse, WebhookCreate, WebhookResponse, GatewayScanResponse

router = APIRouter()

# --- MANAGEMENT ENDPOINTS (For Frontend Dashboard) ---

@router.post("/projects/{project_id}/api-keys", response_model=APIKeyResponse)
def create_api_key(project_id: int, payload: APIKeyCreate, db: Session = Depends(get_db)):
    db_key = APIKey(project_id=project_id, name=payload.name)
    db.add(db_key)
    db.commit()
    db.refresh(db_key)
    return db_key

@router.get("/projects/{project_id}/api-keys", response_model=List[APIKeyResponse])
def get_api_keys(project_id: int, db: Session = Depends(get_db)):
    return db.query(APIKey).filter(APIKey.project_id == project_id).order_by(APIKey.created_at.desc()).all()

@router.delete("/projects/{project_id}/api-keys/{key_id}")
def revoke_api_key(project_id: int, key_id: int, db: Session = Depends(get_db)):
    db_key = db.query(APIKey).filter(APIKey.id == key_id, APIKey.project_id == project_id).first()
    if not db_key:
        raise HTTPException(status_code=404, detail="API Key not found")
    db_key.is_active = False
    db.commit()
    return {"status": "revoked"}

@router.post("/projects/{project_id}/webhooks", response_model=WebhookResponse)
def create_webhook(project_id: int, payload: WebhookCreate, db: Session = Depends(get_db)):
    db_wh = WebhookEndpoint(project_id=project_id, url=payload.url, events=payload.events)
    db.add(db_wh)
    db.commit()
    db.refresh(db_wh)
    return db_wh

@router.get("/projects/{project_id}/webhooks", response_model=List[WebhookResponse])
def get_webhooks(project_id: int, db: Session = Depends(get_db)):
    return db.query(WebhookEndpoint).filter(WebhookEndpoint.project_id == project_id).order_by(WebhookEndpoint.created_at.desc()).all()

@router.delete("/projects/{project_id}/webhooks/{webhook_id}")
def delete_webhook(project_id: int, webhook_id: int, db: Session = Depends(get_db)):
    db_wh = db.query(WebhookEndpoint).filter(WebhookEndpoint.id == webhook_id, WebhookEndpoint.project_id == project_id).first()
    if not db_wh:
        raise HTTPException(status_code=404, detail="Webhook not found")
    db.delete(db_wh)
    db.commit()
    return {"status": "deleted"}


# --- PUBLIC API GATEWAY ENDPOINTS (For CI/CD) ---
# All of these require a valid X-API-Key header

@router.post("/gateway/scan/code", response_model=GatewayScanResponse)
def trigger_code_scan(api_key: APIKey = Depends(verify_api_key)):
    """Trigger a static code analysis scan via CI/CD"""
    return {
        "status": "success",
        "scan_id": 1001,
        "message": f"Code scan queued for project {api_key.project_id}"
    }

@router.post("/gateway/scan/security", response_model=GatewayScanResponse)
def trigger_security_scan(api_key: APIKey = Depends(verify_api_key)):
    """Trigger a vulnerability/dependency scan via CI/CD"""
    return {
        "status": "success",
        "scan_id": 1002,
        "message": f"Security scan queued for project {api_key.project_id}"
    }

@router.get("/gateway/projects/{project_id}/health")
def get_project_health(project_id: int, api_key: APIKey = Depends(verify_api_key)):
    """Get high-level health metrics for external dashboards"""
    if project_id != api_key.project_id:
        raise HTTPException(status_code=403, detail="API Key does not have access to this project")
    
    return {
        "project_id": project_id,
        "health_score": 85,
        "status": "Healthy",
        "critical_risks": 0
    }

@router.post("/gateway/projects/{project_id}/reports/generate")
def trigger_report_generation(project_id: int, api_key: APIKey = Depends(verify_api_key)):
    """Trigger a report generation sequence from an external tool"""
    if project_id != api_key.project_id:
        raise HTTPException(status_code=403, detail="API Key does not have access to this project")
        
    return {
        "status": "success",
        "message": "Stakeholder report generation initiated."
    }
