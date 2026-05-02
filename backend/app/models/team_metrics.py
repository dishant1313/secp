from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Boolean, JSON
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base

class DeveloperMetric(Base):
    __tablename__ = "developer_metrics"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False, index=True)
    name = Column(String, nullable=False)
    role = Column(String, nullable=False)
    
    # 7.11 Team Collaboration Health metrics
    collaboration_score = Column(Float, default=0.0)
    responsiveness_score = Column(Float, default=0.0)
    review_participation_score = Column(Float, default=0.0)
    knowledge_silos = Column(JSON, default=list) # List of modules they are a silo for
    is_bottleneck = Column(Boolean, default=False)
    
    # 7.13 Burnout Detector metrics
    burnout_risk_score = Column(Float, default=0.0)
    status = Column(String, default="Green") # Green, Yellow, Orange, Red
    commit_count = Column(Integer, default=0)
    after_hours_commits = Column(Integer, default=0)
    prs_reviewed = Column(Integer, default=0)
    consecutive_days_no_break = Column(Integer, default=0)
    
    # Raw Data Sources (Future proofing for 7.20 Integration)
    github_username = Column(String, nullable=True)
    slack_id = Column(String, nullable=True)
    jira_account_id = Column(String, nullable=True)

    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    project = relationship("Project", back_populates="developer_metrics")
