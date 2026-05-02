from pydantic import BaseModel
from typing import Optional

class EstimationBase(BaseModel):
    model_used: Optional[str] = None
    estimated_hours: Optional[float] = None
    estimated_cost: Optional[float] = None
    actual_hours: Optional[float] = None
    actual_cost: Optional[float] = None
    accuracy_pct: Optional[float] = None

class EstimationCreate(EstimationBase):
    project_id: int
    sprint_id: Optional[int] = None

class EstimationResponse(EstimationBase):
    id: int
    project_id: int
    sprint_id: Optional[int] = None

    class Config:
        from_attributes = True

class EstimationPredictionRequest(BaseModel):
    features_count: int = 10
    complexity: int = 5  # 1-10
    team_size: int = 3
    hourly_rate: float = 50.0

class ModelPrediction(BaseModel):
    hours: float
    cost: float

class EstimationPredictionResponse(BaseModel):
    cocomo: ModelPrediction
    ucp: ModelPrediction
    random_forest: ModelPrediction
    ensemble: ModelPrediction
