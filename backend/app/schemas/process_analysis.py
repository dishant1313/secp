from pydantic import BaseModel
from typing import List, Dict, Any

class ProcessAnalysisResponse(BaseModel):
    project_id: int
    score: float
    classification: str
    metrics: Dict[str, Any]
    recommendations: List[str]
