from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime, Boolean
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base

class MeetingTranscript(Base):
    __tablename__ = "meeting_transcripts"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False, index=True)
    title = Column(String, nullable=False)
    raw_text = Column(Text, nullable=False)
    summary = Column(Text, nullable=True)
    topics = Column(Text, nullable=True) # JSON or comma separated
    participants = Column(String, nullable=True) # comma separated
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    project = relationship("Project", back_populates="meeting_transcripts")
    action_items = relationship("MeetingActionItem", back_populates="transcript", cascade="all, delete-orphan")
    decisions = relationship("MeetingDecision", back_populates="transcript", cascade="all, delete-orphan")


class MeetingActionItem(Base):
    __tablename__ = "meeting_action_items"

    id = Column(Integer, primary_key=True, index=True)
    transcript_id = Column(Integer, ForeignKey("meeting_transcripts.id"), nullable=False, index=True)
    description = Column(String, nullable=False)
    owner = Column(String, nullable=True)
    due_date = Column(String, nullable=True)
    priority = Column(String, nullable=True)
    status = Column(String, default="open") # open, in progress, done
    jira_synced = Column(Boolean, default=False)
    jira_ticket_key = Column(String, nullable=True)

    # Relationships
    transcript = relationship("MeetingTranscript", back_populates="action_items")


class MeetingDecision(Base):
    __tablename__ = "meeting_decisions"

    id = Column(Integer, primary_key=True, index=True)
    transcript_id = Column(Integer, ForeignKey("meeting_transcripts.id"), nullable=False, index=True)
    description = Column(String, nullable=False)
    
    # Relationships
    transcript = relationship("MeetingTranscript", back_populates="decisions")
