from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.database import engine, Base
from contextlib import asynccontextmanager
import asyncio

# Import all models to ensure they are registered with SQLAlchemy
from app.models import project, user, requirement, sprint, risk, estimation, meeting, scan, integration, debt, meeting_intelligence, team_metrics, retrospective, report, notification, ai_assistant, gateway
from app.core.scheduler import start_background_poller

# Create all tables (useful for local SQLite testing)
Base.metadata.create_all(bind=engine)

from app.api.endpoints import requirements
from app.api.endpoints import sdlc
from app.api.endpoints import documents
from app.api.endpoints import uml
from app.api.endpoints import projects
from app.api.endpoints import dashboard
from app.api.endpoints import sprints
from app.api.endpoints import risks
from app.api.endpoints import meetings
from app.api.endpoints import estimations
from app.api.endpoints import integrations
from app.api.endpoints import process
from app.api.endpoints import debt
from app.api.endpoints import meeting_intelligence
from app.api.endpoints import team
from app.api.endpoints import retrospective
from app.api.endpoints import reports
from app.api.endpoints import notifications
from app.api.endpoints import ai_assistant
from app.api.endpoints import gateway
from app.api.endpoints import auth
from app.api.endpoints import compliance

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Start the continuous polling loop in the background
    poller_task = asyncio.create_task(start_background_poller())
    yield
    # Clean up background tasks on shutdown
    poller_task.cancel()

app = FastAPI(
    title="DevLens API",
    description="Automated SDLC Intelligence Platform API",
    version="1.0.0",
    lifespan=lifespan
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # configure according to needs
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(requirements.router, prefix="/api/v1/projects", tags=["requirements"])
app.include_router(sdlc.router, prefix="/api/v1/projects", tags=["sdlc"])
app.include_router(documents.router, prefix="/api/v1/projects", tags=["documents"])
app.include_router(uml.router, prefix="/api/v1/projects", tags=["uml"])
app.include_router(projects.router, prefix="/api/v1/projects", tags=["projects"])
app.include_router(dashboard.router, prefix="/api/v1/projects", tags=["dashboard"])
app.include_router(sprints.router, prefix="/api/v1/projects/{project_id}/sprints", tags=["sprints"])
app.include_router(risks.router, prefix="/api/v1/projects/{project_id}/risks", tags=["risks"])
app.include_router(meetings.router, prefix="/api/v1/projects/{project_id}/meetings", tags=["meetings"])
app.include_router(estimations.router, prefix="/api/v1/projects/{project_id}/estimations", tags=["estimations"])
app.include_router(integrations.router, prefix="/api/v1/projects", tags=["integrations"])
app.include_router(process.router, prefix="/api/v1/projects", tags=["process-analysis"])
app.include_router(debt.router, prefix="/api/v1/projects", tags=["debt"])
app.include_router(meeting_intelligence.router, prefix="/api/v1/projects", tags=["meeting-intelligence"])
app.include_router(team.router, prefix="/api/v1/projects", tags=["team-metrics"])
app.include_router(retrospective.router, prefix="/api/v1/projects", tags=["retrospective"])
app.include_router(reports.router, prefix="/api/v1/projects", tags=["reports"])
app.include_router(notifications.router, prefix="/api/v1/projects", tags=["notifications"])
app.include_router(ai_assistant.router, prefix="/api/v1/projects", tags=["ai_assistant"])
app.include_router(gateway.router, prefix="/api/v1", tags=["gateway"])
app.include_router(auth.router, prefix="/api/v1/auth", tags=["auth"])
app.include_router(compliance.router, prefix="/api/v1/projects", tags=["compliance"])


@app.get("/api/v1/health")
def health_check():
    return {"status": "ok", "service": "DevLens API Backend"}


