from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class APIKeyCreate(BaseModel):
    name: str

class APIKeyResponse(BaseModel):
    id: int
    name: str
    key_value: str
    created_at: datetime
    last_used_at: Optional[datetime]
    is_active: bool

    class Config:
        from_attributes = True

class WebhookCreate(BaseModel):
    url: str
    events: List[str]

class WebhookResponse(BaseModel):
    id: int
    url: str
    events: List[str]
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

class GatewayScanResponse(BaseModel):
    status: str
    scan_id: Optional[int]
    message: str
