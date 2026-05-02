from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from app.core.database import Base

class Meeting(Base):
    __tablename__ = "meetings"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False, index=True)
    title = Column(String, nullable=False)
    date = Column(DateTime(timezone=True))
    participants_json = Column(JSON, default=[])
    transcript_text = Column(String)
    summary_json = Column(JSON, default={})
    action_items_json = Column(JSON, default=[])

    # Relationships
    project = relationship("Project", back_populates="meetings")
