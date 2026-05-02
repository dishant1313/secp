from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Boolean
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base

class TechDebtItem(Base):
    __tablename__ = "tech_debt_items"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False, index=True)
    title = Column(String, nullable=False)
    module = Column(String, nullable=False)
    category = Column(String, nullable=False) # Code, Design, Test, Documentation, Dependency, Infrastructure
    severity = Column(String, nullable=False) # Low, Medium, High, Critical
    remediation_hours = Column(Float, nullable=False)
    impact_score = Column(Float, nullable=False)
    jira_synced = Column(Boolean, default=False)
    jira_ticket_key = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    project = relationship("Project", back_populates="tech_debt_items")
