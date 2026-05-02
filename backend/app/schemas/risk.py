from pydantic import BaseModel
from typing import Optional
from datetime import datetime

class RiskBase(BaseModel):
    title: str
    category: Optional[str] = None
    likelihood: Optional[int] = None
    impact: Optional[int] = None
    status: Optional[str] = "Identified"
    owner_id: Optional[int] = None
    mitigation: Optional[str] = None

class RiskCreate(RiskBase):
    project_id: int

class RiskResponse(RiskBase):
    id: int
    project_id: int
    score: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True


class PriBreakdown(BaseModel):
    schedule_risk: float
    scope_risk: float
    technical_delay_risk: float


class PriWeights(BaseModel):
    schedule: float
    scope: float
    technical_delay: float


class ProjectRiskIndexResponse(BaseModel):
    project_risk_index: float
    risk_level: str
    breakdown: PriBreakdown
    weights: PriWeights
