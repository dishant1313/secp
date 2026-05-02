from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.models.estimation import Estimation
from app.schemas.estimation import EstimationCreate, EstimationResponse, EstimationPredictionRequest, EstimationPredictionResponse
from app.ml.effort_estimator import predict_effort

router = APIRouter()

@router.post("/", response_model=EstimationResponse)
def create_estimation(estimation: EstimationCreate, db: Session = Depends(get_db)):
    db_estimation = Estimation(**estimation.model_dump())
    db.add(db_estimation)
    db.commit()
    db.refresh(db_estimation)
    return db_estimation

@router.get("/", response_model=List[EstimationResponse])
def get_estimations(project_id: int, db: Session = Depends(get_db)):
    estimations = db.query(Estimation).filter(Estimation.project_id == project_id).all()
    return estimations

@router.post("/predict", response_model=EstimationPredictionResponse)
def predict_estimation(request: EstimationPredictionRequest):
    predictions = predict_effort(
        features_count=request.features_count,
        complexity=request.complexity,
        team_size=request.team_size,
        hourly_rate=request.hourly_rate
    )
    return predictions
