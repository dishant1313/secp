import requests
from typing import List, Dict
from datetime import datetime, timedelta

class GitHubClient:
    def __init__(self, base_url: str, api_token: str):
        # Base url is typically https://api.github.com
        self.base_url = base_url.rstrip('/')
        self.headers = {
            "Authorization": f"token {api_token}",
            "Accept": "application/vnd.github.v3+json",
            "X-GitHub-Api-Version": "2022-11-28"
        }
        
    def fetch_milestones(self, repo_full_name: str) -> List[Dict]:
        url = f"{self.base_url}/repos/{repo_full_name}/milestones"
        try:
            response = requests.get(url, headers=self.headers, params={"state": "all"}, timeout=10)
            if response.status_code == 200:
                return response.json()
            return []
        except Exception as e:
            print(f"GitHub fetch_milestones error: {e}")
            return []
            
    def fetch_issues_for_milestone(self, repo_full_name: str, milestone_number: str) -> List[Dict]:
        url = f"{self.base_url}/repos/{repo_full_name}/issues"
        try:
            response = requests.get(url, headers=self.headers, params={"state": "all", "milestone": milestone_number}, timeout=10)
            if response.status_code == 200:
                return response.json()
            return []
        except Exception as e:
            print(f"GitHub fetch_issues_for_milestone error: {e}")
            return []

    def push_issue_update(self, repo_full_name: str, issue_number: str, data: Dict) -> bool:
        url = f"{self.base_url}/repos/{repo_full_name}/issues/{issue_number}"
        try:
            response = requests.patch(url, headers=self.headers, json=data, timeout=10)
            return response.status_code == 200
        except Exception as e:
            print(f"GitHub push_issue_update error: {e}")
            return False

    def fetch_contributors(self, repo_full_name: str) -> List[Dict]:
        """Fetches all contributors for a repository with their commit counts."""
        url = f"{self.base_url}/repos/{repo_full_name}/contributors"
        try:
            response = requests.get(url, headers=self.headers, params={"per_page": 100}, timeout=15)
            if response.status_code == 200:
                return response.json()
            return []
        except Exception as e:
            print(f"GitHub fetch_contributors error: {e}")
            return []

    def fetch_pull_requests(self, repo_full_name: str, state: str = "all") -> List[Dict]:
        """Fetches pull requests for a repository (last 30 days to respect rate limits)."""
        since = (datetime.utcnow() - timedelta(days=30)).isoformat() + "Z"
        url = f"{self.base_url}/repos/{repo_full_name}/pulls"
        all_prs = []
        page = 1
        try:
            while page <= 3:  # Cap at 3 pages (300 PRs) for free-tier rate limits
                response = requests.get(url, headers=self.headers, params={
                    "state": state, "per_page": 100, "page": page,
                    "sort": "updated", "direction": "desc"
                }, timeout=15)
                if response.status_code != 200:
                    break
                data = response.json()
                if not data:
                    break
                all_prs.extend(data)
                page += 1
            return all_prs
        except Exception as e:
            print(f"GitHub fetch_pull_requests error: {e}")
            return []

    def fetch_pr_reviews(self, repo_full_name: str, pr_number: int) -> List[Dict]:
        """Fetches reviews for a specific pull request."""
        url = f"{self.base_url}/repos/{repo_full_name}/pulls/{pr_number}/reviews"
        try:
            response = requests.get(url, headers=self.headers, timeout=10)
            if response.status_code == 200:
                return response.json()
            return []
        except Exception as e:
            print(f"GitHub fetch_pr_reviews error: {e}")
            return []

    def fetch_commits(self, repo_full_name: str, since_days: int = 30) -> List[Dict]:
        """Fetches recent commits for a repository."""
        since = (datetime.utcnow() - timedelta(days=since_days)).isoformat() + "Z"
        url = f"{self.base_url}/repos/{repo_full_name}/commits"
        all_commits = []
        page = 1
        try:
            while page <= 3:  # Cap at 3 pages for free-tier rate limits
                response = requests.get(url, headers=self.headers, params={
                    "since": since, "per_page": 100, "page": page
                }, timeout=15)
                if response.status_code != 200:
                    break
                data = response.json()
                if not data:
                    break
                all_commits.extend(data)
                page += 1
            return all_commits
        except Exception as e:
            print(f"GitHub fetch_commits error: {e}")
            return []
