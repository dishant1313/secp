from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
import random
import time

from app.core.database import get_db
from app.models.debt import TechDebtItem
from app.models.project import Project
from app.schemas.debt import TechDebtDashboardResponse, TechDebtItemResponse, HeatmapNode, TrendPoint

router = APIRouter()

@router.post("/{project_id}/debt/scan")
def scan_technical_debt(project_id: int, db: Session = Depends(get_db)):
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # Clear old simulated debt
    db.query(TechDebtItem).filter(TechDebtItem.project_id == project_id).delete()

    # Heuristic simulation of debt items
    modules = ["Authentication", "Payment Gateway", "User Profile", "Database ORM", "Notification Service", "API Gateway"]
    categories = ["Code", "Design", "Test", "Documentation", "Dependency", "Infrastructure"]
    severities = ["Low", "Medium", "High", "Critical"]
    
    # Generate 15-30 items
    num_items = random.randint(15, 30)
    for _ in range(num_items):
        severity = random.choices(severities, weights=[40, 30, 20, 10])[0]
        remediation_hours = {"Low": 1.5, "Medium": 4.0, "High": 8.0, "Critical": 16.0}[severity] * random.uniform(0.8, 1.2)
        impact_score = {"Low": 10, "Medium": 40, "High": 75, "Critical": 95}[severity] + random.randint(-5, 5)

        item = TechDebtItem(
            project_id=project_id,
            title=f"Refactor {random.choice(['duplicate code', 'legacy API', 'missing tests', 'hardcoded values', 'monolithic class'])}",
            module=random.choice(modules),
            category=random.choice(categories),
            severity=severity,
            remediation_hours=round(remediation_hours, 1),
            impact_score=min(100, max(0, impact_score))
        )
        db.add(item)
    
    db.commit()
    return {"status": "success", "message": f"Scanned and detected {num_items} technical debt items."}

@router.get("/{project_id}/debt/dashboard", response_model=TechDebtDashboardResponse)
def get_tech_debt_dashboard(project_id: int, db: Session = Depends(get_db)):
    items = db.query(TechDebtItem).filter(TechDebtItem.project_id == project_id).order_by(TechDebtItem.impact_score.desc()).all()
    
    total_items = len(items)
    total_hours = sum(i.remediation_hours for i in items)
    
    # Dev cost simulation (e.g. 5 devs * 40 hours * 4 weeks) = 800 hours.
    dev_cost = 800.0
    tdr = (total_hours / dev_cost) * 100 if dev_cost > 0 else 0

    # Heatmap Grouping
    module_groups = {}
    for item in items:
        if item.module not in module_groups:
            module_groups[item.module] = {"score": 0, "criticals": 0}
        module_groups[item.module]["score"] += item.impact_score
        if item.severity == "Critical":
            module_groups[item.module]["criticals"] += 1
            
    heatmap = [
        HeatmapNode(module=mod, debt_score=data["score"], critical_issues=data["criticals"])
        for mod, data in module_groups.items()
    ]

    # Simulated Trend data
    trend = [
        TrendPoint(sprint="Sprint 1", accrued=40, paid_down=20, net_debt=120),
        TrendPoint(sprint="Sprint 2", accrued=30, paid_down=35, net_debt=115),
        TrendPoint(sprint="Sprint 3", accrued=20, paid_down=45, net_debt=90),
        TrendPoint(sprint="Sprint 4", accrued=50, paid_down=10, net_debt=130),
        TrendPoint(sprint="Sprint 5", accrued=15, paid_down=50, net_debt=95),
    ]

    return TechDebtDashboardResponse(
        tdr_percentage=round(tdr, 1),
        total_remediation_hours=round(total_hours, 1),
        total_debt_items=total_items,
        heatmap=heatmap,
        trend=trend,
        backlog=items
    )

@router.post("/{project_id}/debt/jira-sync/{item_id}")
def sync_jira_ticket(project_id: int, item_id: int, db: Session = Depends(get_db)):
    item = db.query(TechDebtItem).filter(TechDebtItem.id == item_id, TechDebtItem.project_id == project_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
        
    time.sleep(1) # Simulate network call
    
    item.jira_synced = True
    item.jira_ticket_key = f"TECH-{random.randint(1000, 9999)}"
    db.commit()
    
    return {"status": "success", "ticket": item.jira_ticket_key}
