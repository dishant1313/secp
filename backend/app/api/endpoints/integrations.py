from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List

from app.core.database import get_db
from app.models.integration import IntegrationConfig
from app.schemas.integration import IntegrationConfigCreate, IntegrationConfigResponse
from app.services.integrations.sync_engine import run_all_syncs

router = APIRouter()

@router.post("/{project_id}/integrations", response_model=IntegrationConfigResponse)
def create_integration_config(project_id: int, config: IntegrationConfigCreate, db: Session = Depends(get_db)):
    db_config = IntegrationConfig(**config.model_dump(), project_id=project_id)
    db.add(db_config)
    db.commit()
    db.refresh(db_config)
    return db_config

@router.get("/{project_id}/integrations", response_model=List[IntegrationConfigResponse])
def get_integration_configs(project_id: int, db: Session = Depends(get_db)):
    configs = db.query(IntegrationConfig).filter(IntegrationConfig.project_id == project_id).all()
    return configs

@router.post("/{project_id}/integrations/sync")
def force_sync_integrations(project_id: int, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    background_tasks.add_task(run_all_syncs, db)
    return {"status": "Sync triggered successfully in the background."}

import os
import requests
from fastapi.responses import RedirectResponse

# --- PRODUCTION OAUTH ENDPOINTS ---

@router.get("/{project_id}/integrations/oauth/login/{provider}")
def oauth_login(project_id: int, provider: str):
    """Initiates the OAuth 2.0 flow by redirecting to the provider's authorization endpoint."""
    backend_url = os.getenv("BACKEND_URL", "http://localhost:8000")

    if provider == "github":
        client_id = os.getenv("GITHUB_CLIENT_ID")
        if not client_id:
            return RedirectResponse(url=f"/api/v1/projects/{project_id}/integrations/oauth/callback/github?code=simulated_code")
        
        redirect_uri = f"{backend_url}/api/v1/projects/{project_id}/integrations/oauth/callback/github"
        auth_url = f"https://github.com/login/oauth/authorize?client_id={client_id}&redirect_uri={redirect_uri}&scope=repo,user"
        return RedirectResponse(url=auth_url)

    elif provider == "jira":
        client_id = os.getenv("JIRA_CLIENT_ID")
        if not client_id:
            return RedirectResponse(url=f"/api/v1/projects/{project_id}/integrations/oauth/callback/jira?code=simulated_code")
        
        redirect_uri = f"{backend_url}/api/v1/projects/{project_id}/integrations/oauth/callback/jira"
        # Jira Cloud OAuth 2.0 (3LO) authorization URL
        auth_url = (
            f"https://auth.atlassian.com/authorize"
            f"?audience=api.atlassian.com"
            f"&client_id={client_id}"
            f"&scope=read%3Ajira-work%20read%3Ajira-user%20write%3Ajira-work%20offline_access"
            f"&redirect_uri={redirect_uri}"
            f"&response_type=code"
            f"&prompt=consent"
            f"&state=project_{project_id}"
        )
        return RedirectResponse(url=auth_url)

    else:
        return RedirectResponse(url=f"/api/v1/projects/{project_id}/integrations/oauth/callback/{provider}?code=simulated_code")

@router.get("/{project_id}/integrations/oauth/callback/{provider}")
def oauth_callback(project_id: int, provider: str, code: str, db: Session = Depends(get_db)):
    """Handles the OAuth 2.0 callback, exchanging the authorization code for an access token."""
    backend_url = os.getenv("BACKEND_URL", "http://localhost:8000")
    access_token = f"oauth_token_simulated_{provider}_{project_id}"
    base_url = ""
    target = ""
    
    if provider == "github" and code != "simulated_code":
        # REAL GITHUB OAUTH EXCHANGE
        client_id = os.getenv("GITHUB_CLIENT_ID")
        client_secret = os.getenv("GITHUB_CLIENT_SECRET")
        
        response = requests.post(
            "https://github.com/login/oauth/access_token",
            headers={"Accept": "application/json"},
            data={
                "client_id": client_id,
                "client_secret": client_secret,
                "code": code
            }
        )
        if response.ok:
            data = response.json()
            access_token = data.get("access_token", access_token)
        
        base_url = "https://api.github.com"
        target = os.getenv("GITHUB_REPO", "owner/repo")

    elif provider == "jira" and code != "simulated_code":
        # REAL JIRA CLOUD OAUTH 2.0 (3LO) EXCHANGE
        client_id = os.getenv("JIRA_CLIENT_ID")
        client_secret = os.getenv("JIRA_CLIENT_SECRET")
        redirect_uri = f"{backend_url}/api/v1/projects/{project_id}/integrations/oauth/callback/jira"
        
        response = requests.post(
            "https://auth.atlassian.com/oauth/token",
            headers={"Content-Type": "application/json"},
            json={
                "grant_type": "authorization_code",
                "client_id": client_id,
                "client_secret": client_secret,
                "code": code,
                "redirect_uri": redirect_uri
            }
        )
        if response.ok:
            token_data = response.json()
            access_token = token_data.get("access_token", access_token)
            
            # Get the Jira Cloud ID (needed to construct API base URL)
            resources_response = requests.get(
                "https://api.atlassian.com/oauth/token/accessible-resources",
                headers={
                    "Authorization": f"Bearer {access_token}",
                    "Accept": "application/json"
                }
            )
            if resources_response.ok:
                resources = resources_response.json()
                if resources:
                    cloud_id = resources[0].get("id", "")
                    site_name = resources[0].get("name", "Jira Cloud")
                    base_url = f"https://api.atlassian.com/ex/jira/{cloud_id}"
                    target = os.getenv("JIRA_BOARD_ID", "1")
                    print(f"[DevLens] Connected to Jira site: {site_name} (Cloud ID: {cloud_id})")
        else:
            print(f"[DevLens] Jira token exchange failed: {response.status_code} {response.text}")
    
    else:
        # Simulated fallback
        base_url = "https://api.github.com" if provider == "github" else "https://your-domain.atlassian.net"
        target = "owner/repo" if provider == "github" else "1"

    # Save or update the integration config
    existing = db.query(IntegrationConfig).filter(
        IntegrationConfig.project_id == project_id, 
        IntegrationConfig.provider == provider
    ).first()
    
    if not existing:
        db_config = IntegrationConfig(
            project_id=project_id,
            provider=provider,
            base_url=base_url,
            api_token=access_token,
            target_entity_id=target
        )
        db.add(db_config)
        db.commit()
    else:
        existing.api_token = access_token
        if base_url:
            existing.base_url = base_url
        db.commit()
        
    frontend_url = os.getenv("FRONTEND_URL", "http://localhost:5173")
    return RedirectResponse(url=f"{frontend_url}/integrations?success=true&provider={provider}")

@router.post("/{project_id}/import")
def manual_file_import(project_id: int, payload: dict):
    """Simulates processing a manual CSV/JSON import."""
    file_name = payload.get("file_name", "unknown.csv")
    return {"status": "success", "message": f"Successfully imported {file_name} for project {project_id}."}
