from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Float
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base

class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    org_id = Column(Integer, ForeignKey("organizations.id"), nullable=False, index=True)
    name = Column(String, index=True, nullable=False)
    description = Column(String)
    type = Column(String)
    sdlc_model = Column(String, default="Agile")
    start_date = Column(DateTime(timezone=True))
    end_date = Column(DateTime(timezone=True))
    status = Column(String, default="active")
    health_score = Column(Float, default=100.0)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    organization = relationship("Organization", back_populates="projects")
    users = relationship("User", secondary="project_users", back_populates="projects")
    requirements = relationship("Requirement", back_populates="project")
    risks = relationship("Risk", back_populates="project")
    sprints = relationship("Sprint", back_populates="project")
    code_scans = relationship("CodeScan", back_populates="project")
    security_scans = relationship("SecurityScan", back_populates="project")
    estimations = relationship("Estimation", back_populates="project")
    meetings = relationship("Meeting", back_populates="project")
    uml_diagrams = relationship("UMLDiagram", back_populates="project")
    tech_debt_items = relationship("TechDebtItem", back_populates="project")
    meeting_transcripts = relationship("MeetingTranscript", back_populates="project")
    developer_metrics = relationship("DeveloperMetric", back_populates="project")
    retrospectives = relationship("SprintRetrospective", back_populates="project")
    stakeholder_reports = relationship("StakeholderReport", back_populates="project")
    notification_preference = relationship("NotificationPreference", back_populates="project", uselist=False)
    notification_logs = relationship("NotificationLog", back_populates="project")
    chat_sessions = relationship("AIChatSession", back_populates="project")
    api_keys = relationship("APIKey", back_populates="project")
    webhooks = relationship("WebhookEndpoint", back_populates="project")
    compliance_checks = relationship("ComplianceCheck", back_populates="project")
    audit_logs = relationship("AuditLog", back_populates="project")

from sqlalchemy import Table
project_users = Table('project_users', Base.metadata,
    Column('user_id', ForeignKey('users.id'), primary_key=True),
    Column('project_id', ForeignKey('projects.id'), primary_key=True)
)
