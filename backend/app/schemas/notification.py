from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class NotificationPreferenceBase(BaseModel):
    email_enabled: bool = True
    slack_enabled: bool = False
    in_app_enabled: bool = True
    digest_mode: bool = False
    slack_webhook_url: Optional[str] = None
    alert_emails: List[str] = []

class NotificationPreferenceResponse(NotificationPreferenceBase):
    id: int
    project_id: int

    class Config:
        from_attributes = True

class NotificationLogResponse(BaseModel):
    id: int
    project_id: int
    alert_type: str
    message: str
    channel: str
    status: str
    created_at: datetime

    class Config:
        from_attributes = True
