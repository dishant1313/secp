from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
import random

from app.core.database import get_db
from app.models.project import Project
from app.models.team_metrics import DeveloperMetric
from app.models.integration import IntegrationConfig
from app.schemas.team_metrics import DeveloperMetricResponse, TeamHealthDashboardResponse
from app.services.integrations.sync_engine import _sync_github_developer_metrics

router = APIRouter()

@router.post("/{project_id}/team/scan")
def scan_team_metrics(project_id: int, db: Session = Depends(get_db)):
    """
    Triggers a real sync of developer metrics from connected integrations (GitHub).
    Falls back to a simulated scan if no integration is configured.
    """
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Check for GitHub integration
    github_config = db.query(IntegrationConfig).filter(
        IntegrationConfig.project_id == project_id,
        IntegrationConfig.provider == "github"
    ).first()

    if github_config and github_config.api_token and not github_config.api_token.startswith("oauth_token_simulated"):
        # Real GitHub integration exists — sync real developer metrics
        try:
            _sync_github_developer_metrics(db, github_config)
            dev_count = db.query(DeveloperMetric).filter(DeveloperMetric.project_id == project_id).count()
            return {"status": "success", "message": f"Synced real metrics for {dev_count} contributors from GitHub.", "source": "github"}
        except Exception as e:
            return {"status": "error", "message": f"GitHub sync failed: {str(e)}", "source": "github"}
    else:
        # No real integration — generate simulated data for demo purposes
        _generate_simulated_team_data(db, project_id)
        return {"status": "success", "message": "Generated simulated team metrics (no GitHub integration found).", "source": "simulated"}


def _generate_simulated_team_data(db: Session, project_id: int):
    """Fallback: generates simulated team metrics when no integration is connected."""
    MOCK_DEVS = [
        {"name": "Alice Smith", "role": "Senior Backend"},
        {"name": "Bob Jones", "role": "Frontend Eng"},
        {"name": "Charlie Day", "role": "Fullstack Eng"},
        {"name": "Diana Prince", "role": "DevOps"}
    ]

    db.query(DeveloperMetric).filter(DeveloperMetric.project_id == project_id).delete()

    for dev in MOCK_DEVS:
        collab = random.uniform(40, 95)
        resp = random.uniform(30, 90)
        review = random.uniform(20, 100)
        commits = random.randint(10, 80)
        after_hours = random.randint(0, 15)
        prs = random.randint(2, 30)
        consec_days = random.randint(0, 14)
        burnout = min(100, (after_hours * 3) + (consec_days * 5) + (commits * 0.2))

        if burnout < 40:
            status = "Green"
        elif burnout < 65:
            status = "Yellow"
        elif burnout < 85:
            status = "Orange"
        else:
            status = "Red"

        metric = DeveloperMetric(
            project_id=project_id,
            name=dev["name"],
            role=dev["role"],
            collaboration_score=collab,
            responsiveness_score=resp,
            review_participation_score=review,
            knowledge_silos=[],
            is_bottleneck=False,
            burnout_risk_score=burnout,
            status=status,
            commit_count=commits,
            after_hours_commits=after_hours,
            prs_reviewed=prs,
            consecutive_days_no_break=consec_days
        )
        db.add(metric)

    db.commit()

@router.get("/{project_id}/team/health", response_model=TeamHealthDashboardResponse)
def get_team_health(project_id: int, db: Session = Depends(get_db)):
    devs = db.query(DeveloperMetric).filter(DeveloperMetric.project_id == project_id).all()
    if not devs:
        return TeamHealthDashboardResponse(
            team_collaboration_index=0,
            knowledge_distribution_score=0,
            responsiveness_score=0,
            cross_team_collaboration_score=0,
            communication_frequency_score=0,
            review_participation_score=0,
            developers=[], bottlenecks=[], silos=[]
        )
        
    tci = sum(d.collaboration_score for d in devs) / len(devs)
    resp = sum(d.responsiveness_score for d in devs) / len(devs)
    rev = sum(d.review_participation_score for d in devs) / len(devs)
    
    bottlenecks = [d for d in devs if d.is_bottleneck]
    
    silo_list = []
    for d in devs:
        for s in d.knowledge_silos:
            silo_list.append({"module": s, "owner": d.name})

    return TeamHealthDashboardResponse(
        team_collaboration_index=tci,
        knowledge_distribution_score=max(0, 100 - (len(silo_list) * 15)),
        responsiveness_score=resp,
        cross_team_collaboration_score=random.uniform(60, 90),
        communication_frequency_score=random.uniform(50, 95),
        review_participation_score=rev,
        developers=devs,
        bottlenecks=bottlenecks,
        silos=silo_list
    )

@router.get("/{project_id}/team/burnout", response_model=List[DeveloperMetricResponse])
def get_burnout_metrics(project_id: int, db: Session = Depends(get_db)):
    return db.query(DeveloperMetric).filter(DeveloperMetric.project_id == project_id).order_by(DeveloperMetric.burnout_risk_score.desc()).all()
