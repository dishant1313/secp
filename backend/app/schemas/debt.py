from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class TechDebtItemBase(BaseModel):
    title: str
    module: str
    category: str
    severity: str
    remediation_hours: float
    impact_score: float

class TechDebtItemCreate(TechDebtItemBase):
    pass

class TechDebtItemResponse(TechDebtItemBase):
    id: int
    project_id: int
    jira_synced: bool
    jira_ticket_key: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class HeatmapNode(BaseModel):
    module: str
    debt_score: float
    critical_issues: int

class TrendPoint(BaseModel):
    sprint: str
    accrued: float
    paid_down: float
    net_debt: float

class TechDebtDashboardResponse(BaseModel):
    tdr_percentage: float
    total_remediation_hours: float
    total_debt_items: int
    heatmap: List[HeatmapNode]
    trend: List[TrendPoint]
    backlog: List[TechDebtItemResponse]
