from fastapi import APIRouter
from app.schemas.sdlc import SDLCClassifyRequest, SDLCClassifyResponse
from app.ml.sdlc_classifier import sdlc_classifier

router = APIRouter()

@router.post("/{project_id}/sdlc/classify", response_model=SDLCClassifyResponse)
def classify_project_phase(project_id: int, request: SDLCClassifyRequest):
    """
    Simulates a Machine Learning prediction regarding which stage of development the project is in
    based on aggregate metrics (bugs, velocity, estimates).
    """
    
    features = request.dict()
    predicted_phase, confidence = sdlc_classifier.predict(features)
    
    # Determine a small message describing confidence
    message = f"Strong indicator: Model is confident the project is in the {predicted_phase} phase."
    if confidence < 75.0:
        message = f"Warning: Metrics are inconsistent. Suggesting {predicted_phase} phase, but manual review is advised."

    return SDLCClassifyResponse(
        project_id=project_id,
        predicted_phase=predicted_phase,
        confidence_score=confidence,
        analysis_message=message
    )
