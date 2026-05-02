from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime, JSON
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base

class SprintRetrospective(Base):
    __tablename__ = "sprint_retrospectives"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False, index=True)
    sprint_id = Column(Integer, ForeignKey("sprints.id"), nullable=False, unique=True, index=True)
    
    summary = Column(Text, nullable=True)
    what_went_well = Column(Text, nullable=True)
    what_didnt_go_well = Column(Text, nullable=True)
    root_causes = Column(Text, nullable=True)
    key_metrics = Column(JSON, default=dict)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    project = relationship("Project", back_populates="retrospectives")
    sprint = relationship("Sprint", back_populates="retrospective")
    action_items = relationship("RetroActionItem", back_populates="retrospective", cascade="all, delete-orphan")


class RetroActionItem(Base):
    __tablename__ = "retro_action_items"

    id = Column(Integer, primary_key=True, index=True)
    retrospective_id = Column(Integer, ForeignKey("sprint_retrospectives.id"), nullable=False, index=True)
    description = Column(String, nullable=False)
    owner = Column(String, nullable=True)
    status = Column(String, default="pending") # pending, completed
    
    # Relationships
    retrospective = relationship("SprintRetrospective", back_populates="action_items")
