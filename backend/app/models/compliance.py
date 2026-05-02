from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Text
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base

class ComplianceCheck(Base):
    __tablename__ = "compliance_checks"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), index=True, nullable=False)
    standard_name = Column(String, index=True, nullable=False) # e.g. "GDPR", "ISO 25010"
    status = Column(String, default="Pending") # Pass, Fail, Partial, Pending
    details = Column(Text, nullable=True) # JSON or text breakdown
    last_run = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())

    project = relationship("Project", back_populates="compliance_checks")

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), index=True, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    event_type = Column(String, index=True, nullable=False) # e.g. "REQUIREMENT_CHANGED", "SECURITY_SCAN_RAN"
    description = Column(Text, nullable=False)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())
    hash_signature = Column(String, nullable=False) # SHA-256 hash for tamper-evidence

    project = relationship("Project", back_populates="audit_logs")
    user = relationship("User")
