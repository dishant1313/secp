from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Float
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base

class Requirement(Base):
    __tablename__ = "requirements"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False, index=True)
    req_id = Column(String, index=True) # e.g. FR-001
    title = Column(String, nullable=False)
    description = Column(String)
    type = Column(String) # Functional, Non-Functional, etc.
    priority = Column(String) # MoSCoW
    status = Column(String, default="draft")
    confidence_score = Column(Float)
    created_by = Column(Integer, ForeignKey("users.id"))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    project = relationship("Project", back_populates="requirements")
    creator = relationship("User", back_populates="created_requirements")
