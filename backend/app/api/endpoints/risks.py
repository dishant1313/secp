from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.models.risk import Risk
from app.models.sprint import Sprint, Task
from app.models.requirement import Requirement
from app.schemas.risk import RiskCreate, RiskResponse, ProjectRiskIndexResponse
from app.services.risk_engine import calculate_project_risk_index

router = APIRouter()

@router.get("/pri", response_model=ProjectRiskIndexResponse)
def get_project_risk_index(project_id: int, db: Session = Depends(get_db)):
    sprints = db.query(Sprint).filter(Sprint.project_id == project_id).all()
    requirements = db.query(Requirement).filter(Requirement.project_id == project_id).all()
    
    # We need to fetch all tasks for this project's sprints
    sprint_ids = [s.id for s in sprints]
    tasks = []
    if sprint_ids:
        tasks = db.query(Task).filter(Task.sprint_id.in_(sprint_ids)).all()
        
    pri_data = calculate_project_risk_index(sprints, requirements, tasks)
    return pri_data

@router.post("/", response_model=RiskResponse)
def create_risk(risk: RiskCreate, db: Session = Depends(get_db)):
    db_risk = Risk(**risk.model_dump())
    # automatically calculate risk score if not provided mathematically
    db_risk.score = (db_risk.likelihood or 0) * (db_risk.impact or 0)
    db.add(db_risk)
    db.commit()
    db.refresh(db_risk)
    return db_risk

@router.get("/", response_model=List[RiskResponse])
def get_risks(project_id: int, db: Session = Depends(get_db)):
    risks = db.query(Risk).filter(Risk.project_id == project_id).all()
    return risks
