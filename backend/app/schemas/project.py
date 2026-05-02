from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class ProjectBase(BaseModel):
    name: str
    description: Optional[str] = None
    type: Optional[str] = None
    sdlc_model: Optional[str] = None

class ProjectCreate(ProjectBase):
    org_id: int

class ProjectResponse(ProjectBase):
    id: int
    org_id: int
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    status: Optional[str] = None
    health_score: Optional[int] = None

    class Config:
        from_attributes = True
