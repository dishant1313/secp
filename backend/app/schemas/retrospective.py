from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime

class RetroActionItemBase(BaseModel):
    description: str
    owner: Optional[str] = None
    status: str = "pending"

class RetroActionItemResponse(RetroActionItemBase):
    id: int
    retrospective_id: int

    class Config:
        from_attributes = True

class SprintRetrospectiveBase(BaseModel):
    summary: Optional[str] = None
    what_went_well: Optional[str] = None
    what_didnt_go_well: Optional[str] = None
    root_causes: Optional[str] = None
    key_metrics: Dict[str, Any] = {}

class SprintRetrospectiveCreate(SprintRetrospectiveBase):
    pass

class SprintRetrospectiveResponse(SprintRetrospectiveBase):
    id: int
    project_id: int
    sprint_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None
    action_items: List[RetroActionItemResponse] = []

    class Config:
        from_attributes = True
