from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class IntegrationConfigBase(BaseModel):
    provider: str
    base_url: str
    api_token: str
    target_entity_id: str

class IntegrationConfigCreate(IntegrationConfigBase):
    pass # project_id gets injected from path parameter

class IntegrationConfigResponse(IntegrationConfigBase):
    id: int
    project_id: int
    last_sync_timestamp: Optional[datetime] = None

    class Config:
        from_attributes = True
