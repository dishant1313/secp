from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List, Dict

from app.core.database import get_db
from app.models.uml import UMLDiagram
from app.schemas.uml import UMLDiagramCreate, UMLDiagramResponse
from app.ml.uml_generator import UMLGenerator

router = APIRouter()
uml_gen = UMLGenerator()

class RequirementsPayload(BaseModel):
    requirements: List[Dict]

@router.post("/{project_id}/uml/generate")
def generate_uml_diagram(project_id: int, payload: RequirementsPayload):
    """
    Takes a structured list of requirements and uses Gemini LLM to map 
    it strictly to React Flow nodes and edges JSON structure.
    """
    graph_data = uml_gen.generate_reactflow_graph(payload.requirements)
    
    if "error" in graph_data:
        raise HTTPException(status_code=500, detail=graph_data["error"])
        
    return {
        "status": "success",
        "project_id": project_id,
        "graph": graph_data
    }

@router.get("/{project_id}/uml", response_model=UMLDiagramResponse)
def get_uml_diagram(project_id: int, db: Session = Depends(get_db)):
    diagram = db.query(UMLDiagram).filter(UMLDiagram.project_id == project_id).order_by(UMLDiagram.created_at.desc()).first()
    if not diagram:
        raise HTTPException(status_code=404, detail="No UML diagram found for this project.")
    return diagram

@router.post("/{project_id}/uml/save", response_model=UMLDiagramResponse)
def save_uml_diagram(project_id: int, payload: UMLDiagramCreate, db: Session = Depends(get_db)):
    diagram = db.query(UMLDiagram).filter(UMLDiagram.project_id == project_id).first()
    if diagram:
        diagram.xml_data = payload.xml_data
    else:
        diagram = UMLDiagram(project_id=project_id, xml_data=payload.xml_data)
        db.add(diagram)
        
    db.commit()
    db.refresh(diagram)
    return diagram
