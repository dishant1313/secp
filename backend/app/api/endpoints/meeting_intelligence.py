from fastapi import APIRouter, Depends, HTTPException, Body
from sqlalchemy.orm import Session
from typing import List
import json
import time
import random

from app.core.database import get_db
from app.models.project import Project
from app.models.meeting_intelligence import MeetingTranscript, MeetingActionItem, MeetingDecision
from app.schemas.meeting_intelligence import MeetingTranscriptResponse, MeetingTranscriptBase
from app.ml.meeting_intelligence import MeetingIntelligenceEngine

router = APIRouter()

@router.post("/{project_id}/meetings/analyze", response_model=MeetingTranscriptResponse)
def analyze_meeting(project_id: int, payload: MeetingTranscriptBase, db: Session = Depends(get_db)):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # 1. Extract intelligence via Gemini
    extracted_data = MeetingIntelligenceEngine.extract_intelligence(payload.raw_text)

    # 2. Save Transcript
    transcript = MeetingTranscript(
        project_id=project_id,
        title=extracted_data.get("title", payload.title),
        raw_text=payload.raw_text,
        summary=extracted_data.get("summary", ""),
        participants=json.dumps(extracted_data.get("participants", [])),
        topics=json.dumps(extracted_data.get("topics", []))
    )
    db.add(transcript)
    db.commit()
    db.refresh(transcript)

    # 3. Save Decisions
    for dec in extracted_data.get("decisions", []):
        db.add(MeetingDecision(transcript_id=transcript.id, description=dec))
        
    # 4. Save Action Items
    for ai in extracted_data.get("action_items", []):
        db.add(MeetingActionItem(
            transcript_id=transcript.id,
            description=ai.get("description", "Unknown task"),
            owner=ai.get("owner"),
            due_date=ai.get("due_date"),
            priority=ai.get("priority")
        ))
    
    db.commit()
    db.refresh(transcript)
    return transcript

@router.get("/{project_id}/meetings/archive", response_model=List[MeetingTranscriptResponse])
def get_meeting_archive(project_id: int, db: Session = Depends(get_db)):
    transcripts = db.query(MeetingTranscript).filter(MeetingTranscript.project_id == project_id).order_by(MeetingTranscript.created_at.desc()).all()
    return transcripts

@router.post("/{project_id}/meetings/action-items/{item_id}/sync")
def sync_action_item_jira(project_id: int, item_id: int, db: Session = Depends(get_db)):
    item = db.query(MeetingActionItem).join(MeetingTranscript).filter(
        MeetingActionItem.id == item_id, 
        MeetingTranscript.project_id == project_id
    ).first()
    
    if not item:
        raise HTTPException(status_code=404, detail="Action item not found")
        
    time.sleep(1) # Simulate network call
    
    item.jira_synced = True
    item.jira_ticket_key = f"TASK-{random.randint(1000, 9999)}"
    db.commit()
    
    return {"status": "success", "ticket": item.jira_ticket_key}
