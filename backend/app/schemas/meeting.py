from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime

class MeetingBase(BaseModel):
    title: str
    transcript_text: Optional[str] = None

class MeetingCreate(MeetingBase):
    project_id: int
    date: Optional[datetime] = None
    participants_json: Optional[List[str]] = []

class MeetingResponse(MeetingBase):
    id: int
    project_id: int
    date: Optional[datetime] = None
    participants_json: Optional[List[str]] = []
    summary_json: Optional[Dict[str, Any]] = {}
    action_items_json: Optional[List[Dict[str, Any]]] = []

    class Config:
        from_attributes = True
