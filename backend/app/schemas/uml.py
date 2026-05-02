from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class UMLDiagramBase(BaseModel):
    xml_data: str

class UMLDiagramCreate(UMLDiagramBase):
    pass

class UMLDiagramUpdate(UMLDiagramBase):
    pass

class UMLDiagramResponse(UMLDiagramBase):
    id: int
    project_id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True
