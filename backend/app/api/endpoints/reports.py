from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.models.project import Project
from app.models.report import StakeholderReport
from app.schemas.report import StakeholderReportResponse, StakeholderReportCreate, EmailReportRequest
from app.ml.report_generator import ReportGeneratorEngine
from app.core.email_service import EmailService

router = APIRouter()

@router.post("/{project_id}/reports/generate", response_model=StakeholderReportResponse)
def generate_report(project_id: int, payload: StakeholderReportCreate, db: Session = Depends(get_db)):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Mock metrics gathering for the report
    metrics = {
        "velocity_trend": "+5%",
        "test_coverage": "82%",
        "open_critical_bugs": 2,
        "technical_debt_ratio": "14%",
        "active_risks": 3
    }

    # Generate AI content
    ai_content = ReportGeneratorEngine.generate_report(payload.report_type, metrics)

    report = StakeholderReport(
        project_id=project_id,
        report_type=payload.report_type,
        title=payload.title,
        config=payload.config,
        generated_content=ai_content
    )
    
    db.add(report)
    db.commit()
    db.refresh(report)
    return report

@router.get("/{project_id}/reports", response_model=List[StakeholderReportResponse])
def get_reports(project_id: int, db: Session = Depends(get_db)):
    reports = db.query(StakeholderReport).filter(StakeholderReport.project_id == project_id).order_by(StakeholderReport.created_at.desc()).all()
    return reports

@router.get("/{project_id}/reports/{report_id}", response_model=StakeholderReportResponse)
def get_report(project_id: int, report_id: int, db: Session = Depends(get_db)):
    report = db.query(StakeholderReport).filter(
        StakeholderReport.project_id == project_id,
        StakeholderReport.id == report_id
    ).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    return report

@router.post("/{project_id}/reports/{report_id}/email")
def email_report(project_id: int, report_id: int, payload: EmailReportRequest, db: Session = Depends(get_db)):
    report = db.query(StakeholderReport).filter(
        StakeholderReport.project_id == project_id,
        StakeholderReport.id == report_id
    ).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")

    success = EmailService.send_html_email(
        subject=report.title,
        html_content=payload.html_content,
        recipients=payload.recipients
    )

    if not success:
        raise HTTPException(status_code=500, detail="Failed to send email. Check SMTP configuration.")

    return {"status": "success", "message": "Email sent successfully"}
