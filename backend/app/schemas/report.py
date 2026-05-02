from pydantic import BaseModel
from typing import Optional, Dict, Any, List
from datetime import datetime

class StakeholderReportBase(BaseModel):
    report_type: str
    title: str
    config: Dict[str, Any] = {}
    generated_content: Dict[str, Any] = {}

class StakeholderReportCreate(StakeholderReportBase):
    pass

class StakeholderReportResponse(StakeholderReportBase):
    id: int
    project_id: int
    created_at: datetime

    class Config:
        from_attributes = True

class EmailReportRequest(BaseModel):
    recipients: List[str]
    html_content: str
