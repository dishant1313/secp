from pydantic import BaseModel
from typing import List

class DashboardStat(BaseModel):
    title: str
    value: str
    iconType: str
    trend: str

class Anomaly(BaseModel):
    message: str
    time_ago: str

class DashboardResponse(BaseModel):
    stats: List[DashboardStat]
    anomalies: List[Anomaly]

class ChartDataPoint(BaseModel):
    name: str
    value1: float
    value2: float

class TaskDistribution(BaseModel):
    name: str
    value: int
    color: str

class SprintHealthResponse(BaseModel):
    project_health_score: int
    health_status: str
    goal: str
    goal_completion: int
    burndown: List[ChartDataPoint]
    task_distribution: List[TaskDistribution]
    cycle_time: float
    bottlenecks: int

class SprintVelocityResponse(BaseModel):
    velocity_chart: List[ChartDataPoint]
    avg_velocity: float
