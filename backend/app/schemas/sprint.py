from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class SprintBase(BaseModel):
    name: str
    goal: Optional[str] = None
    planned_points: Optional[float] = 0.0
    completed_points: Optional[float] = 0.0
    status: Optional[str] = "planned"

class SprintCreate(SprintBase):
    project_id: int
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None

class SprintResponse(SprintBase):
    id: int
    project_id: int
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None

    class Config:
        from_attributes = True

class TaskBase(BaseModel):
    title: str
    jira_key: Optional[str] = None
    type: Optional[str] = None
    status: Optional[str] = "To Do"
    story_points: Optional[float] = None
    assignee_id: Optional[int] = None

class TaskCreate(TaskBase):
    sprint_id: int

class TaskResponse(TaskBase):
    id: int
    sprint_id: int
    created_at: datetime

    class Config:
        from_attributes = True
