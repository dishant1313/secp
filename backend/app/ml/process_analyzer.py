from sqlalchemy.orm import Session
from app.models.sprint import Sprint
from app.models.meeting import Meeting
from app.schemas.process_analysis import ProcessAnalysisResponse

def analyze_process_metrics(db: Session, project_id: int) -> ProcessAnalysisResponse:
    sprints = db.query(Sprint).filter(Sprint.project_id == project_id).all()
    meetings = db.query(Meeting).filter(Meeting.project_id == project_id).all()
    
    metrics = {
        "sprint_count": len(sprints),
        "meeting_count": len(meetings),
        "avg_sprint_duration_days": 0.0,
        "completion_variance_pct": 0.0,
        "ceremony_frequency_score": 0.0
    }
    
    score = 0.0
    classification = "Unknown"
    recommendations = []
    
    if len(sprints) < 2:
        return ProcessAnalysisResponse(
            project_id=project_id,
            score=50.0,
            classification="Hybrid / Insufficient Data",
            metrics=metrics,
            recommendations=["Gather more historical sprint data or manually log iterations to classify the process."]
        )
    
    # Calculate average sprint duration
    total_days = 0
    valid_sprints = 0
    for s in sprints:
        if s.start_date and s.end_date:
            duration = (s.end_date - s.start_date).days
            if duration > 0:
                total_days += duration
                valid_sprints += 1
                
    if valid_sprints > 0:
        metrics["avg_sprint_duration_days"] = round(total_days / valid_sprints, 1)
        
    duration = metrics["avg_sprint_duration_days"]
    
    # Evaluate agile traits
    # 1. Sprint Length: 7 to 30 days is standard Agile. > 60 is waterfall.
    if duration >= 7 and duration <= 28:
        score += 40
    elif duration > 28 and duration <= 60:
        score += 20
    elif duration > 60:
        score += 0 # Waterfall indicator
    else:
        score += 20 # probably < 7 days, pseudo-agile/kanban
        
    # 2. Ceremonies frequency
    # We expect roughly 1 meeting per day per sprint if daily standups exist.
    if len(meetings) > (len(sprints) * 3):
        metrics["ceremony_frequency_score"] = 1.0 # High
        score += 30
    elif len(meetings) > 0:
        metrics["ceremony_frequency_score"] = 0.5 # Medium
        score += 15
    else:
        score += 0
        
    # 3. Completion Variance
    total_variance = 0.0
    for s in sprints:
        planned = s.planned_points or 1.0 # avoid div by zero safely
        completed = s.completed_points or 0.0
        variance = abs(planned - completed) / planned
        total_variance += variance
        
    metrics["completion_variance_pct"] = round((total_variance / len(sprints)) * 100, 1)
    if metrics["completion_variance_pct"] < 20: # Consistently finishing work
        score += 30
    elif metrics["completion_variance_pct"] < 50:
        score += 15
        
    # Final Classification
    if score >= 80:
        classification = "Pure Agile"
        recommendations.append("Excellent Agile cadence. Maintain 1-4 week sprints and daily standups.")
    elif score >= 60:
        classification = "Agile-leaning"
        recommendations.append("Strong Agile fundamentals. Look into reducing completion variance by breaking down stories further.")
    elif score >= 40:
        classification = "Hybrid"
        recommendations.append("Process is mixed. Consider standardizing iteration lengths for better predictability.")
    elif score >= 20:
        classification = "Waterfall-leaning"
        recommendations.append("Long iteration cycles detected. Try planning shorter 2-week sprints to increase feedback loops.")
    else:
        classification = "Pure Waterfall"
        recommendations.append("Process operates on macro-milestones. If market needs change frequently, shift towards Agile iterative delivery.")
        
    return ProcessAnalysisResponse(
        project_id=project_id,
        score=score,
        classification=classification,
        metrics=metrics,
        recommendations=recommendations
    )
