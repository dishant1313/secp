from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime

class MeetingActionItemBase(BaseModel):
    description: str
    owner: Optional[str] = None
    due_date: Optional[str] = None
    priority: Optional[str] = None
    status: str = "open"

class MeetingActionItemResponse(MeetingActionItemBase):
    id: int
    transcript_id: int
    jira_synced: bool
    jira_ticket_key: Optional[str] = None

    class Config:
        from_attributes = True

class MeetingDecisionBase(BaseModel):
    description: str

class MeetingDecisionResponse(MeetingDecisionBase):
    id: int
    transcript_id: int

    class Config:
        from_attributes = True

class MeetingTranscriptBase(BaseModel):
    title: str
    raw_text: str

class MeetingTranscriptCreate(MeetingTranscriptBase):
    pass

class MeetingTranscriptResponse(BaseModel):
    id: int
    project_id: int
    title: str
    summary: Optional[str] = None
    topics: Optional[str] = None
    participants: Optional[str] = None
    created_at: datetime
    action_items: List[MeetingActionItemResponse] = []
    decisions: List[MeetingDecisionResponse] = []

    class Config:
        from_attributes = True

# Used to structure Gemini's JSON response
class GeminiActionItem(BaseModel):
    description: str
    owner: Optional[str] = None
    due_date: Optional[str] = None
    priority: Optional[str] = None

class GeminiMeetingExtraction(BaseModel):
    title: str
    summary: str
    participants: List[str]
    topics: List[str]
    decisions: List[str]
    action_items: List[GeminiActionItem]
