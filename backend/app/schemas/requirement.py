from pydantic import BaseModel
from typing import List, Optional

class RequirementExtractRequest(BaseModel):
    raw_text: str

class ExtractedRequirement(BaseModel):
    proposed_id: str
    title: str
    description: str
    type: str
    priority: str
    confidence_score: float
    ambiguous_terms: List[str] = []
    is_ambiguous: bool

class RequirementExtractResponse(BaseModel):
    project_id: int
    extracted_count: int
    requirements: List[ExtractedRequirement]
