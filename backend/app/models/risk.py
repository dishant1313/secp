from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Float
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base

class Risk(Base):
    __tablename__ = "risks"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False, index=True)
    title = Column(String, nullable=False)
    category = Column(String)
    likelihood = Column(Integer) # 1-5
    impact = Column(Integer) # 1-5
    score = Column(Integer) # impact * likelihood
    status = Column(String, default="Identified")
    owner_id = Column(Integer, ForeignKey("users.id"))
    mitigation = Column(String)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    project = relationship("Project", back_populates="risks")
    owner = relationship("User", back_populates="owned_risks")
