from pydantic import BaseModel, Field

class SDLCClassifyRequest(BaseModel):
    completion_rate: float = Field(..., ge=0.0, le=100.0, description="Percentage of project completed")
    bug_count: int = Field(..., ge=0, description="Count of unresolved tracked bugs")
    dev_time_days: int = Field(..., ge=0, description="Days elapsed since project kickoff")
    estimation_variance: float = Field(0.0, description="Percentage of how often estimates miss the actual hours")
    code_quality_score: float = Field(100.0, ge=0.0, le=100.0, description="Average code health from linters")

class SDLCClassifyResponse(BaseModel):
    project_id: int
    predicted_phase: str
    confidence_score: float
    analysis_message: str
