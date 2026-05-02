from sqlalchemy.orm import Session
from datetime import datetime
from collections import defaultdict
from app.models.integration import IntegrationConfig
from app.models.sprint import Sprint, Task
from app.models.team_metrics import DeveloperMetric
from app.services.integrations.jira_client import JiraClient
from app.services.integrations.github_client import GitHubClient

def run_all_syncs(db: Session):
    configs = db.query(IntegrationConfig).all()
    for config in configs:
        try:
            if config.provider.lower() == "jira":
                _sync_jira(db, config)
            elif config.provider.lower() == "github":
                _sync_github(db, config)
                _sync_github_developer_metrics(db, config)
                
            config.last_sync_timestamp = datetime.utcnow()
            db.commit()
        except Exception as e:
            print(f"Error syncing config {config.id}: {e}")
            db.rollback()

def _sync_jira(db: Session, config: IntegrationConfig):
    client = JiraClient(config.base_url, config.api_token)
    sprints_data = client.fetch_sprints(config.target_entity_id)
    
    for s_data in sprints_data:
        sprint_name = s_data.get('name', 'Unnamed Jira Sprint')
        sprint_id_str = str(s_data.get('id'))
        
        sprint = db.query(Sprint).filter(Sprint.project_id == config.project_id, Sprint.name == sprint_name).first()
        if not sprint:
            sprint = Sprint(project_id=config.project_id, name=sprint_name)
            db.add(sprint)
            db.commit()
            db.refresh(sprint)
            
        issues = client.fetch_tasks_for_sprint(config.target_entity_id, sprint_id_str)
        for issue in issues:
            jira_key = issue.get('key')
            title = issue.get('fields', {}).get('summary', 'Unknown Task')
            status = issue.get('fields', {}).get('status', {}).get('name', 'To Do')
            
            task = db.query(Task).filter(Task.sprint_id == sprint.id, Task.jira_key == jira_key).first()
            if not task:
                task = Task(sprint_id=sprint.id, jira_key=jira_key, title=title, status=status)
                db.add(task)
            else:
                task.status = status
        db.commit()

def _sync_github(db: Session, config: IntegrationConfig):
    client = GitHubClient(config.base_url, config.api_token)
    milestones = client.fetch_milestones(config.target_entity_id)
    
    for m in milestones:
        sprint_name = m.get('title', 'Unnamed Milestone')
        m_number = str(m.get('number'))
        
        sprint = db.query(Sprint).filter(Sprint.project_id == config.project_id, Sprint.name == f"GH: {sprint_name}").first()
        if not sprint:
            sprint = Sprint(project_id=config.project_id, name=f"GH: {sprint_name}")
            db.add(sprint)
            db.commit()
            db.refresh(sprint)
            
        issues = client.fetch_issues_for_milestone(config.target_entity_id, m_number)
        for issue in issues:
            gh_key = str(issue.get('number'))
            title = issue.get('title', 'Unknown Issue')
            state = issue.get('state', 'open')
            status = "Done" if state == "closed" else "To Do"
            
            task = db.query(Task).filter(Task.sprint_id == sprint.id, Task.jira_key == gh_key).first()
            if not task:
                task = Task(sprint_id=sprint.id, jira_key=gh_key, title=title, status=status)
                db.add(task)
            else:
                task.status = status
        db.commit()


def _sync_github_developer_metrics(db: Session, config: IntegrationConfig):
    """
    Aggregates real developer metrics from GitHub commits, PRs, and reviews.
    Replaces the old random-number heuristic engine.
    """
    client = GitHubClient(config.base_url, config.api_token)
    repo = config.target_entity_id
    project_id = config.project_id

    # --- Fetch raw data from GitHub ---
    contributors = client.fetch_contributors(repo)
    commits = client.fetch_commits(repo, since_days=30)
    pull_requests = client.fetch_pull_requests(repo, state="all")

    # --- Aggregate commit stats per developer ---
    dev_commits = defaultdict(lambda: {"total": 0, "after_hours": 0, "active_dates": set()})
    for c in commits:
        author = c.get("author")
        if not author:
            continue
        login = author.get("login", "unknown")
        dev_commits[login]["total"] += 1

        # Detect after-hours commits (before 8AM or after 10PM UTC)
        commit_date_str = c.get("commit", {}).get("author", {}).get("date", "")
        if commit_date_str:
            try:
                dt = datetime.fromisoformat(commit_date_str.replace("Z", "+00:00"))
                if dt.hour < 8 or dt.hour >= 22:
                    dev_commits[login]["after_hours"] += 1
                dev_commits[login]["active_dates"].add(dt.date())
            except (ValueError, TypeError):
                pass

    # --- Aggregate PR authorship and review stats ---
    dev_prs_authored = defaultdict(int)
    dev_prs_reviewed = defaultdict(int)
    dev_files_touched = defaultdict(set)

    for pr in pull_requests:
        pr_author = pr.get("user", {}).get("login", "unknown")
        dev_prs_authored[pr_author] += 1

        # Fetch reviews for each PR (limited to first 10 PRs to respect rate limits)
        pr_number = pr.get("number")
        if pr_number and pull_requests.index(pr) < 10:
            reviews = client.fetch_pr_reviews(repo, pr_number)
            for review in reviews:
                reviewer = review.get("user", {}).get("login", "unknown")
                if reviewer != pr_author:
                    dev_prs_reviewed[reviewer] += 1

    # --- Build contributor map with roles from GitHub ---
    contributor_map = {}
    for contrib in contributors:
        login = contrib.get("login", "unknown")
        contributor_map[login] = contrib.get("contributions", 0)

    # --- Calculate and upsert DeveloperMetric records ---
    all_logins = set(list(dev_commits.keys()) + list(contributor_map.keys()))

    # Clear old metrics for this project
    db.query(DeveloperMetric).filter(DeveloperMetric.project_id == project_id).delete()

    max_commits = max((dev_commits[l]["total"] for l in all_logins if l in dev_commits), default=1) or 1
    max_prs_reviewed = max(dev_prs_reviewed.values(), default=1) or 1

    for login in all_logins:
        commit_info = dev_commits.get(login, {"total": 0, "after_hours": 0, "active_dates": set()})
        total_commits = commit_info["total"]
        after_hours = commit_info["after_hours"]
        active_dates = commit_info["active_dates"]
        prs_reviewed = dev_prs_reviewed.get(login, 0)

        # Calculate consecutive active days (rough estimate)
        if active_dates:
            sorted_dates = sorted(active_dates)
            max_streak = 1
            current_streak = 1
            for i in range(1, len(sorted_dates)):
                if (sorted_dates[i] - sorted_dates[i-1]).days == 1:
                    current_streak += 1
                    max_streak = max(max_streak, current_streak)
                else:
                    current_streak = 1
            consec_days = max_streak
        else:
            consec_days = 0

        # Collaboration score: normalized (commits + PRs reviewed) contribution
        collab_raw = (total_commits / max_commits * 50) + (prs_reviewed / max_prs_reviewed * 50)
        collaboration_score = min(round(collab_raw, 1), 100.0)

        # Review participation: how much reviewing they do relative to the top reviewer
        review_participation = min(round((prs_reviewed / max_prs_reviewed) * 100, 1), 100.0)

        # Responsiveness: inverse of after-hours ratio (fewer after-hours = more responsive during work hours)
        after_hours_ratio = after_hours / max(total_commits, 1)
        responsiveness_score = round(max(0, 100 - (after_hours_ratio * 200)), 1)

        # Burnout risk heuristic based on real data
        burnout = min(100, (after_hours * 3) + (consec_days * 5) + (total_commits * 0.2))
        if burnout < 40:
            status = "Green"
        elif burnout < 65:
            status = "Yellow"
        elif burnout < 85:
            status = "Orange"
        else:
            status = "Red"

        # Bottleneck detection: if one person reviews >50% of all reviews
        total_reviews_all = sum(dev_prs_reviewed.values()) or 1
        is_bottleneck = (prs_reviewed / total_reviews_all) > 0.5

        metric = DeveloperMetric(
            project_id=project_id,
            name=login,
            role="Contributor",
            github_username=login,
            collaboration_score=collaboration_score,
            responsiveness_score=responsiveness_score,
            review_participation_score=review_participation,
            knowledge_silos=[],
            is_bottleneck=is_bottleneck,
            burnout_risk_score=round(burnout, 1),
            status=status,
            commit_count=total_commits,
            after_hours_commits=after_hours,
            prs_reviewed=prs_reviewed,
            consecutive_days_no_break=consec_days,
        )
        db.add(metric)

    db.commit()
    print(f"Synced real developer metrics for {len(all_logins)} contributors on project {project_id}.")
