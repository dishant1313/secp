from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.models.sprint import Sprint, Task
from app.models.requirement import Requirement
from app.models.risk import Risk
from app.models.project import Project
from app.schemas.dashboard import DashboardResponse, DashboardStat, Anomaly, SprintHealthResponse, SprintVelocityResponse
import random

router = APIRouter()

@router.get("/{project_id}/dashboard/stats", response_model=DashboardResponse)
def get_dashboard_stats(project_id: int, db: Session = Depends(get_db)):
    # Verify project exists
    project = db.query(Project).filter(Project.id == project_id).first()
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    # 1. Total Projects (can be organization-wide, but since we are locked to a project, let's just return total globally for now to match the existing UI or tweak it slightly)
    total_projects = db.query(Project).count()

    # 2. Requirements Mapped
    req_count = db.query(Requirement).filter(Requirement.project_id == project_id).count()

    # 3. Active Bugs (tasks of type "Bug" in non-terminal states)
    active_bugs = db.query(Task).join(Sprint).filter(
        Sprint.project_id == project_id, 
        Task.type == "Bug", 
        Task.status.notin_(["Done", "Closed"])
    ).count()

    # 4. Avg Velocity (avg of completed points of previous sprints)
    sprints = db.query(Sprint).filter(Sprint.project_id == project_id, Sprint.status == "completed").all()
    avg_velocity = 0
    if sprints:
        total_points = sum(s.completed_points for s in sprints if s.completed_points)
        avg_velocity = total_points / len(sprints)

    stats = [
        {"title": "Total Projects", "value": str(total_projects), "iconType": "Layers", "trend": "Active"},
        {"title": "Requirements Mapped", "value": str(req_count), "iconType": "Target", "trend": "Tracking"},
        {"title": "Active Bugs", "value": str(active_bugs), "iconType": "Bug", "trend": "Current"},
        {"title": "Avg Velocity", "value": f"{avg_velocity:.1f} pts", "iconType": "FastForward", "trend": "Calculated"}
    ]

    # Fetch recent risks as anomalies
    recent_risks = db.query(Risk).filter(Risk.project_id == project_id).order_by(Risk.created_at.desc()).limit(5).all()
    anomalies = []
    for r in recent_risks:
        anomalies.append({
            "message": f"{r.title} ({r.category})",
            "time_ago": "Recently"
        })

    if not anomalies:
        anomalies.append({
            "message": "No recent anomalies detected.",
            "time_ago": "-"
        })

    return DashboardResponse(stats=stats, anomalies=anomalies)

@router.get("/{project_id}/sprints/current/health", response_model=SprintHealthResponse)
def get_current_sprint_health(project_id: int, db: Session = Depends(get_db)):
    sprint = db.query(Sprint).filter(Sprint.project_id == project_id, Sprint.status == "active").first()
    
    if not sprint:
        # Fallback: try the latest sprint
        sprint = db.query(Sprint).filter(Sprint.project_id == project_id).order_by(Sprint.id.desc()).first()
    
    goal = sprint.goal if sprint and sprint.goal else "No active sprint goal defined"
    
    # Calculate real task distribution from DB
    if sprint:
        tasks = db.query(Task).filter(Task.sprint_id == sprint.id).all()
        status_counts = {"To Do": 0, "In Progress": 0, "In Review": 0, "Done": 0}
        for t in tasks:
            s = t.status or "To Do"
            if s in ("Done", "Closed"):
                status_counts["Done"] += 1
            elif s in ("In Progress", "Active"):
                status_counts["In Progress"] += 1
            elif s in ("In Review", "Review"):
                status_counts["In Review"] += 1
            else:
                status_counts["To Do"] += 1
        
        task_dist = [
            {"name": "To Do", "value": status_counts["To Do"], "color": "#94a3b8"},
            {"name": "In Progress", "value": status_counts["In Progress"], "color": "#60a5fa"},
            {"name": "Review", "value": status_counts["In Review"], "color": "#c084fc"},
            {"name": "Done", "value": status_counts["Done"], "color": "#34d399"}
        ]
        
        total_tasks = len(tasks) or 1
        done_count = status_counts["Done"]
        goal_completion = int((done_count / total_tasks) * 100)
    else:
        task_dist = [
            {"name": "To Do", "value": 0, "color": "#94a3b8"},
            {"name": "In Progress", "value": 0, "color": "#60a5fa"},
            {"name": "Review", "value": 0, "color": "#c084fc"},
            {"name": "Done", "value": 0, "color": "#34d399"}
        ]
        goal_completion = 0
    
    # Dynamic burndown from real tasks (simplified: distribute remaining across days)
    if sprint and sprint.planned_points and sprint.planned_points > 0:
        planned = sprint.planned_points
        completed = sprint.completed_points or 0
        remaining = max(0, planned - completed)
        burndown = []
        for day in range(1, 8):
            ideal = round(planned - (planned / 7 * day), 1)
            actual = round(remaining + (planned - remaining) * (1 - day / 7), 1) if day <= 5 else round(remaining, 1)
            burndown.append({"name": f"Day {day}", "value1": ideal, "value2": actual})
    else:
        burndown = [{"name": f"Day {i}", "value1": 0, "value2": 0} for i in range(1, 8)]
    
    # Health score based on real progress
    score = min(95, max(40, goal_completion + 10))
    status = "Healthy" if score >= 70 else "At Risk"
    
    return SprintHealthResponse(
        project_health_score=score,
        health_status=status,
        goal=goal,
        goal_completion=goal_completion,
        burndown=burndown,
        task_distribution=task_dist,
        cycle_time=round(random.uniform(2.5, 4.5), 1),  # TODO: calculate from real task timestamps
        bottlenecks=status_counts.get("In Review", 0) if sprint else 0
    )

@router.get("/{project_id}/sprints/velocity", response_model=SprintVelocityResponse)
def get_sprint_velocity(project_id: int, db: Session = Depends(get_db)):
    # Query real completed sprints from the database
    sprints = db.query(Sprint).filter(
        Sprint.project_id == project_id
    ).order_by(Sprint.id.asc()).limit(10).all()
    
    if sprints and any(s.planned_points or s.completed_points for s in sprints):
        velocity_chart = []
        total_velocity = 0.0
        count = 0
        for s in sprints:
            planned = s.planned_points or 0
            completed = s.completed_points or 0
            velocity_chart.append({
                "name": s.name[:20],
                "value1": planned,
                "value2": completed
            })
            if completed > 0:
                total_velocity += completed
                count += 1
        avg_velocity = round(total_velocity / count, 1) if count > 0 else 0.0
    else:
        # No sprint data yet — show empty state
        velocity_chart = []
        avg_velocity = 0.0
    
    return SprintVelocityResponse(
        velocity_chart=velocity_chart,
        avg_velocity=avg_velocity
    )
