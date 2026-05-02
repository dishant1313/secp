from sqlalchemy import Column, Integer, String, ForeignKey, Float
from sqlalchemy.orm import relationship
from app.core.database import Base

class Estimation(Base):
    __tablename__ = "estimations"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False, index=True)
    sprint_id = Column(Integer, ForeignKey("sprints.id"), nullable=True, index=True)
    model_used = Column(String) # e.g. RF, XGBoost, COCOMO
    estimated_hours = Column(Float)
    estimated_cost = Column(Float)
    actual_hours = Column(Float)
    actual_cost = Column(Float)
    accuracy_pct = Column(Float)

    # Relationships
    project = relationship("Project", back_populates="estimations")
    sprint = relationship("Sprint")
