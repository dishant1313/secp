from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Float, JSON
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base

class CodeScan(Base):
    __tablename__ = "code_scans"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False, index=True)
    repo_url = Column(String)
    scan_date = Column(DateTime(timezone=True), server_default=func.now())
    quality_score = Column(Float)
    complexity_avg = Column(Float)
    coverage_pct = Column(Float)
    debt_hours = Column(Float)
    results_json = Column(JSON, default={})

    # Relationships
    project = relationship("Project", back_populates="code_scans")

class SecurityScan(Base):
    __tablename__ = "security_scans"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False, index=True)
    scan_date = Column(DateTime(timezone=True), server_default=func.now())
    security_score = Column(Float)
    critical_count = Column(Integer, default=0)
    high_count = Column(Integer, default=0)
    results_json = Column(JSON, default={})

    # Relationships
    project = relationship("Project", back_populates="security_scans")
