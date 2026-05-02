from sqlalchemy import Column, Integer, String, ForeignKey, DateTime, JSON
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base

class StakeholderReport(Base):
    __tablename__ = "stakeholder_reports"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False, index=True)
    
    report_type = Column(String, nullable=False) # e.g. "Weekly Status", "Sprint Review", "Monthly Executive Summary"
    title = Column(String, nullable=False)
    
    generated_content = Column(JSON, default=dict) # Stores the AI-generated narrative sections
    config = Column(JSON, default=dict) # Stores branding (color, logo) and which sections are enabled
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    project = relationship("Project", back_populates="stakeholder_reports")
