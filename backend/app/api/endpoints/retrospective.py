from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.models.project import Project
from app.models.sprint import Sprint
from app.models.retrospective import SprintRetrospective, RetroActionItem
from app.schemas.retrospective import SprintRetrospectiveResponse, SprintRetrospectiveCreate
from app.ml.retro_generator import RetroGeneratorEngine

router = APIRouter()

@router.post("/{project_id}/sprints/{sprint_id}/retro/generate", response_model=SprintRetrospectiveResponse)
def generate_retro(project_id: int, sprint_id: int, db: Session = Depends(get_db)):
    project = db.query(Project).filter(Project.id == project_id).first()
    sprint = db.query(Sprint).filter(Sprint.id == sprint_id, Sprint.project_id == project_id).first()
    
    if not project or not sprint:
        raise HTTPException(status_code=404, detail="Project or Sprint not found")

    # Mock metrics gathering
    metrics = {
        "planned_points": sprint.planned_points or 40,
        "completed_points": sprint.completed_points or 35,
        "bugs_introduced": 12,
        "bugs_resolved": 10,
        "prs_merged": 25,
        "prs_pending": 8,
        "blocked_tasks_count": 3
    }

    # Generate AI content
    ai_data = RetroGeneratorEngine.generate_retro(metrics)

    # Check if retro exists, if so delete and recreate or update
    existing_retro = db.query(SprintRetrospective).filter(SprintRetrospective.sprint_id == sprint_id).first()
    if existing_retro:
        db.delete(existing_retro)
        db.commit()

    retro = SprintRetrospective(
        project_id=project_id,
        sprint_id=sprint_id,
        summary=ai_data.get("summary"),
        what_went_well=ai_data.get("what_went_well"),
        what_didnt_go_well=ai_data.get("what_didnt_go_well"),
        root_causes=ai_data.get("root_causes"),
        key_metrics=metrics
    )
    db.add(retro)
    db.commit()
    db.refresh(retro)

    for item in ai_data.get("action_items", []):
        db.add(RetroActionItem(
            retrospective_id=retro.id,
            description=item.get("description"),
            owner=item.get("owner")
        ))
    
    db.commit()
    db.refresh(retro)
    return retro

@router.get("/{project_id}/sprints/{sprint_id}/retro", response_model=SprintRetrospectiveResponse)
def get_retro(project_id: int, sprint_id: int, db: Session = Depends(get_db)):
    retro = db.query(SprintRetrospective).filter(
        SprintRetrospective.project_id == project_id,
        SprintRetrospective.sprint_id == sprint_id
    ).first()
    
    if not retro:
        raise HTTPException(status_code=404, detail="Retrospective not found for this sprint")
        
    return retro

@router.put("/{project_id}/sprints/{sprint_id}/retro", response_model=SprintRetrospectiveResponse)
def update_retro(project_id: int, sprint_id: int, payload: SprintRetrospectiveCreate, db: Session = Depends(get_db)):
    retro = db.query(SprintRetrospective).filter(
        SprintRetrospective.project_id == project_id,
        SprintRetrospective.sprint_id == sprint_id
    ).first()
    
    if not retro:
        raise HTTPException(status_code=404, detail="Retrospective not found")

    retro.summary = payload.summary
    retro.what_went_well = payload.what_went_well
    retro.what_didnt_go_well = payload.what_didnt_go_well
    retro.root_causes = payload.root_causes
    
    db.commit()
    db.refresh(retro)
    return retro
