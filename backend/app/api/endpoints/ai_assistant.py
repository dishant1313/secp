from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.models.ai_assistant import AIChatSession, AIChatMessage
from app.schemas.ai_assistant import ChatMessageRequest, ChatMessageResponse, ChatSessionResponse
from app.ml.ai_assistant import DevLensAIEngine

router = APIRouter()

@router.get("/{project_id}/chat/session", response_model=ChatSessionResponse)
def get_or_create_session(project_id: int, db: Session = Depends(get_db)):
    # Find the most recent session or create a new one
    session = db.query(AIChatSession).filter(AIChatSession.project_id == project_id).order_by(AIChatSession.created_at.desc()).first()
    if not session:
        session = AIChatSession(project_id=project_id)
        db.add(session)
        db.commit()
        db.refresh(session)
    return session

@router.post("/{project_id}/chat", response_model=ChatMessageResponse)
def send_chat_message(project_id: int, payload: ChatMessageRequest, db: Session = Depends(get_db)):
    session_id = payload.session_id
    if not session_id:
        session = db.query(AIChatSession).filter(AIChatSession.project_id == project_id).order_by(AIChatSession.created_at.desc()).first()
        if not session:
            session = AIChatSession(project_id=project_id)
            db.add(session)
            db.commit()
            db.refresh(session)
        session_id = session.id

    # 1. Save user message
    user_msg = AIChatMessage(
        session_id=session_id,
        role="user",
        content=payload.message
    )
    db.add(user_msg)
    db.commit()

    # 2. Get recent history for context
    history_recs = db.query(AIChatMessage).filter(AIChatMessage.session_id == session_id).order_by(AIChatMessage.created_at.desc()).limit(5).all()
    history = [{"role": m.role, "content": m.content} for m in reversed(history_recs)]

    # 3. Generate RAG response
    ai_response = DevLensAIEngine.generate_response(db, project_id, payload.message, history)

    # 4. Save assistant message
    asst_msg = AIChatMessage(
        session_id=session_id,
        role="assistant",
        content=ai_response.get("answer", "Error generating response."),
        confidence=ai_response.get("confidence", "Low"),
        action_taken=ai_response.get("suggested_action")
    )
    db.add(asst_msg)
    db.commit()
    db.refresh(asst_msg)

    return asst_msg
