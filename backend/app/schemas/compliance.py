from pydantic import BaseModel, ConfigDict
from typing import Optional, List, Dict, Any
from datetime import datetime

class ComplianceCheckBase(BaseModel):
    standard_name: str
    status: str
    details: Optional[str] = None

class ComplianceCheckCreate(ComplianceCheckBase):
    project_id: int

class ComplianceCheckResponse(ComplianceCheckBase):
    id: int
    project_id: int
    last_run: datetime

    model_config = ConfigDict(from_attributes=True)

class AuditLogBase(BaseModel):
    event_type: str
    description: str

class AuditLogCreate(AuditLogBase):
    project_id: int
    user_id: Optional[int] = None

class AuditLogResponse(AuditLogBase):
    id: int
    project_id: int
    user_id: Optional[int] = None
    timestamp: datetime
    hash_signature: str

    model_config = ConfigDict(from_attributes=True)

class ComplianceSummaryResponse(BaseModel):
    project_id: int
    overall_status: str
    checks: List[ComplianceCheckResponse]
    recent_audits: List[AuditLogResponse]
