from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime

class DeveloperMetricBase(BaseModel):
    name: str
    role: str
    collaboration_score: float = 0.0
    responsiveness_score: float = 0.0
    review_participation_score: float = 0.0
    knowledge_silos: List[str] = []
    is_bottleneck: bool = False
    
    burnout_risk_score: float = 0.0
    status: str = "Green"
    commit_count: int = 0
    after_hours_commits: int = 0
    prs_reviewed: int = 0
    consecutive_days_no_break: int = 0
    
    github_username: Optional[str] = None
    slack_id: Optional[str] = None
    jira_account_id: Optional[str] = None

class DeveloperMetricResponse(DeveloperMetricBase):
    id: int
    project_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class TeamHealthDashboardResponse(BaseModel):
    team_collaboration_index: float
    knowledge_distribution_score: float
    responsiveness_score: float
    cross_team_collaboration_score: float
    communication_frequency_score: float
    review_participation_score: float
    developers: List[DeveloperMetricResponse]
    bottlenecks: List[DeveloperMetricResponse]
    silos: List[Dict[str, str]] # e.g. [{"module": "Auth API", "owner": "Alice"}]
