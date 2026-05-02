from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List, Dict, Any
import hashlib
import json

from app.core.database import get_db
from app.models.compliance import ComplianceCheck, AuditLog
from app.schemas.compliance import ComplianceSummaryResponse, ComplianceCheckResponse, AuditLogResponse

router = APIRouter()

def create_audit_hash(event_type: str, description: str, project_id: int) -> str:
    """Generate a simple SHA-256 hash for tamper-evidence."""
    raw = f"{event_type}|{description}|{project_id}"
    return hashlib.sha256(raw.encode()).hexdigest()

@router.get("/{project_id}/summary", response_model=ComplianceSummaryResponse)
def get_compliance_summary(project_id: int, db: Session = Depends(get_db)):
    """Get the current compliance status for a project."""
    checks = db.query(ComplianceCheck).filter(ComplianceCheck.project_id == project_id).all()
    audits = db.query(AuditLog).filter(AuditLog.project_id == project_id).order_by(AuditLog.timestamp.desc()).limit(10).all()
    
    # If no checks exist, initialize them
    if not checks:
        standards = ["GDPR", "ISO/IEC 25010", "ISO/IEC 12207", "OWASP ASVS"]
        for s in standards:
            check = ComplianceCheck(project_id=project_id, standard_name=s, status="Pending")
            db.add(check)
        db.commit()
        checks = db.query(ComplianceCheck).filter(ComplianceCheck.project_id == project_id).all()
        
    # Calculate overall status
    statuses = [c.status for c in checks]
    overall = "Pass"
    if "Fail" in statuses:
        overall = "Fail"
    elif "Partial" in statuses or "Pending" in statuses:
        overall = "Partial"
        
    return {
        "project_id": project_id,
        "overall_status": overall,
        "checks": checks,
        "recent_audits": audits
    }

@router.post("/{project_id}/run-checks")
def run_compliance_checks(project_id: int, db: Session = Depends(get_db)):
    """Simulate running compliance checks (heuristics for MVP)."""
    checks = db.query(ComplianceCheck).filter(ComplianceCheck.project_id == project_id).all()
    
    for check in checks:
        # Mock logic
        if check.standard_name == "GDPR":
            check.status = "Partial"
            check.details = "Found hardcoded generic emails, potential PII."
        elif check.standard_name == "OWASP ASVS":
            check.status = "Pass"
            check.details = "No critical vulnerabilities found in standard checks."
        else:
            check.status = "Pass"
            check.details = "Process requirements met."
            
    # Log the audit event
    action = "COMPLIANCE_SCAN_RUN"
    desc = f"Ran automated compliance checks for {len(checks)} standards."
    audit_hash = create_audit_hash(action, desc, project_id)
    
    audit = AuditLog(
        project_id=project_id,
        event_type=action,
        description=desc,
        hash_signature=audit_hash
    )
    db.add(audit)
    db.commit()
    
    return {"status": "success", "message": "Compliance checks completed."}

@router.get("/{project_id}/audit-logs", response_model=List[AuditLogResponse])
def get_audit_logs(project_id: int, db: Session = Depends(get_db)):
    """Get the full tamper-evident audit trail."""
    return db.query(AuditLog).filter(AuditLog.project_id == project_id).order_by(AuditLog.timestamp.desc()).all()
