from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.schemas.process_analysis import ProcessAnalysisResponse
from app.ml.process_analyzer import analyze_process_metrics
from app.models.project import Project

router = APIRouter()

@router.get("/{project_id}/process-analysis", response_model=ProcessAnalysisResponse)
def get_process_analysis(project_id: int, db: Session = Depends(get_db)):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
        
    return analyze_process_metrics(db, project_id)
