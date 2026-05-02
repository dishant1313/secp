from __future__ import annotations

from typing import Iterable, Dict, Any

from app.models.requirement import Requirement
from app.models.sprint import Sprint, Task


def _clamp(value: float, minimum: float = 0.0, maximum: float = 100.0) -> float:
    return max(minimum, min(maximum, value))


def calculate_project_risk_index(
    sprints: Iterable[Sprint],
    requirements: Iterable[Requirement],
    tasks: Iterable[Task],
) -> Dict[str, Any]:
    sprint_list = list(sprints)
    requirement_list = list(requirements)
    task_list = list(tasks)

    # Schedule risk uses velocity shortfall on completed sprints.
    completed_sprints = [s for s in sprint_list if (s.status or "").lower() == "completed"]
    schedule_risk = 0.0
    if completed_sprints:
        total_planned = sum(s.planned_points or 0.0 for s in completed_sprints)
        total_completed = sum(s.completed_points or 0.0 for s in completed_sprints)
        if total_planned > 0:
            schedule_risk = _clamp(((total_planned - total_completed) / total_planned) * 100.0)

    # Scope risk uses volatility from non-approved requirements.
    scope_risk = 0.0
    if requirement_list:
        volatile_statuses = {"draft", "new", "changed", "pending", "review"}
        volatile_count = sum(
            1 for r in requirement_list if (r.status or "").strip().lower() in volatile_statuses
        )
        scope_risk = _clamp((volatile_count / len(requirement_list)) * 100.0)

    # Technical delay risk uses unresolved bugs and blocked work.
    technical_risk = 0.0
    if task_list:
        unresolved_bug_count = sum(
            1
            for t in task_list
            if (t.type or "").strip().lower() == "bug"
            and (t.status or "").strip().lower() not in {"done", "closed", "resolved"}
        )
        blocked_count = sum(
            1 for t in task_list if (t.status or "").strip().lower() in {"blocked", "on hold"}
        )
        technical_risk = _clamp(((unresolved_bug_count + blocked_count) / len(task_list)) * 100.0)

    pri = round((schedule_risk * 0.4) + (scope_risk * 0.3) + (technical_risk * 0.3), 1)

    return {
        "project_risk_index": pri,
        "risk_level": _risk_level(pri),
        "breakdown": {
            "schedule_risk": round(schedule_risk, 1),
            "scope_risk": round(scope_risk, 1),
            "technical_delay_risk": round(technical_risk, 1),
        },
        "weights": {
            "schedule": 0.4,
            "scope": 0.3,
            "technical_delay": 0.3,
        },
    }


def _risk_level(score: float) -> str:
    if score >= 70:
        return "Critical"
    if score >= 40:
        return "Medium"
    return "Low"
