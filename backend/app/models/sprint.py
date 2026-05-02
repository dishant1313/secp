from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Float
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from app.core.database import Base

class Sprint(Base):
    __tablename__ = "sprints"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False, index=True)
    name = Column(String, nullable=False)
    start_date = Column(DateTime(timezone=True))
    end_date = Column(DateTime(timezone=True))
    goal = Column(String)
    planned_points = Column(Float, default=0.0)
    completed_points = Column(Float, default=0.0)
    status = Column(String, default="planned")

    # Relationships
    project = relationship("Project", back_populates="sprints")
    retrospective = relationship("SprintRetrospective", back_populates="sprint", uselist=False)
    tasks = relationship("Task", back_populates="sprint")

class Task(Base):
    __tablename__ = "tasks"

    id = Column(Integer, primary_key=True, index=True)
    sprint_id = Column(Integer, ForeignKey("sprints.id"), nullable=False, index=True)
    jira_key = Column(String, index=True)
    title = Column(String, nullable=False)
    type = Column(String)
    status = Column(String, default="To Do")
    assignee_id = Column(Integer, ForeignKey("users.id"))
    story_points = Column(Float)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    # Relationships
    sprint = relationship("Sprint", back_populates="tasks")
    assignee = relationship("User")
