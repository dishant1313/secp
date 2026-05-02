from fastapi import APIRouter
from app.schemas.requirement import RequirementExtractRequest, RequirementExtractResponse
from app.nlp.requirements_extractor import nlp_engine

router = APIRouter()

@router.post("/{project_id}/requirements/extract", response_model=RequirementExtractResponse)
def extract_requirements(project_id: int, request: RequirementExtractRequest):
    """
    Extract requirements from raw text for a specific project.
    Returns extracted candidates for user review before saving.
    """
    
    extracted = nlp_engine.process_text(request.raw_text)
    
    return RequirementExtractResponse(
        project_id=project_id,
        extracted_count=len(extracted),
        requirements=extracted
    )
