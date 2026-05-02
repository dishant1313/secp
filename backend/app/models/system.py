from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, JSON
from sqlalchemy.sql import func
from app.core.database import Base

class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=True, index=True)
    type = Column(String)
    message = Column(String, nullable=False)
    channel = Column(String) # IN-APP, EMAIL, SLACK
    status = Column(String, default="unread")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    sent_at = Column(DateTime(timezone=True), nullable=True)

class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"), nullable=False, index=True)
    type = Column(String)
    title = Column(String)
    generated_by = Column(Integer, ForeignKey("users.id"))
    file_path = Column(String)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


