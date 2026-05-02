import requests
from typing import List, Dict

class JiraClient:
    def __init__(self, base_url: str, api_token: str):
        """
        Supports both Jira Cloud (OAuth 2.0 3LO) and Jira Server.
        - Cloud base_url: https://api.atlassian.com/ex/jira/{cloudId}
        - Server base_url: https://your-domain.atlassian.net
        """
        self.base_url = base_url.rstrip('/')
        self.is_cloud_oauth = "api.atlassian.com" in base_url
        
        if self.is_cloud_oauth:
            # Jira Cloud OAuth 2.0 uses Bearer tokens
            self.headers = {
                "Authorization": f"Bearer {api_token}",
                "Accept": "application/json"
            }
        else:
            # Jira Server / Cloud with API token
            self.headers = {
                "Authorization": f"Bearer {api_token}",
                "Accept": "application/json"
            }

    def fetch_sprints(self, board_id: str) -> List[Dict]:
        url = f"{self.base_url}/rest/agile/1.0/board/{board_id}/sprint"
        try:
            response = requests.get(url, headers=self.headers, timeout=15)
            if response.status_code == 200:
                return response.json().get('values', [])
            print(f"Jira fetch_sprints response: {response.status_code}")
            return []
        except Exception as e:
            print(f"Jira fetch_sprints error: {e}")
            return []

    def fetch_tasks_for_sprint(self, board_id: str, sprint_id: str) -> List[Dict]:
        url = f"{self.base_url}/rest/agile/1.0/board/{board_id}/sprint/{sprint_id}/issue"
        try:
            response = requests.get(url, headers=self.headers, params={"maxResults": 100}, timeout=15)
            if response.status_code == 200:
                return response.json().get('issues', [])
            return []
        except Exception as e:
            print(f"Jira fetch_tasks_for_sprint error: {e}")
            return []

    def fetch_boards(self) -> List[Dict]:
        """Fetches all available boards to help auto-detect board IDs."""
        url = f"{self.base_url}/rest/agile/1.0/board"
        try:
            response = requests.get(url, headers=self.headers, params={"maxResults": 50}, timeout=15)
            if response.status_code == 200:
                return response.json().get('values', [])
            return []
        except Exception as e:
            print(f"Jira fetch_boards error: {e}")
            return []

    def search_issues(self, jql: str, max_results: int = 50) -> List[Dict]:
        """Search issues using JQL (Jira Query Language)."""
        url = f"{self.base_url}/rest/api/3/search"
        try:
            response = requests.get(url, headers=self.headers, params={
                "jql": jql,
                "maxResults": max_results,
                "fields": "summary,status,assignee,issuetype,priority,created,updated"
            }, timeout=15)
            if response.status_code == 200:
                return response.json().get('issues', [])
            return []
        except Exception as e:
            print(f"Jira search_issues error: {e}")
            return []

    def fetch_project_users(self, project_key: str) -> List[Dict]:
        """Fetches users assignable to a project."""
        url = f"{self.base_url}/rest/api/3/user/assignable/search"
        try:
            response = requests.get(url, headers=self.headers, params={
                "project": project_key, "maxResults": 100
            }, timeout=15)
            if response.status_code == 200:
                return response.json()
            return []
        except Exception as e:
            print(f"Jira fetch_project_users error: {e}")
            return []
            
    def push_task_update(self, issue_key: str, data: Dict) -> bool:
        url = f"{self.base_url}/rest/api/3/issue/{issue_key}"
        try:
            response = requests.put(url, headers=self.headers, json={"fields": data}, timeout=10)
            return response.status_code in [200, 204]
        except Exception as e:
            print(f"Jira push_task_update error: {e}")
            return False
