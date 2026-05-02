from app.core.database import Base
from app.models.organization import Organization
from app.models.user import User
from app.models.project import Project, project_users
from app.models.requirement import Requirement
from app.models.risk import Risk
from app.models.sprint import Sprint, Task
from app.models.scan import CodeScan, SecurityScan
from app.models.estimation import Estimation
from app.models.meeting import Meeting
from app.models.system import Notification, Report
from app.models.uml import UMLDiagram
from app.models.integration import IntegrationConfig
from app.models.debt import TechDebtItem
from app.models.meeting_intelligence import MeetingTranscript, MeetingActionItem, MeetingDecision
from app.models.team_metrics import DeveloperMetric
from app.models.retrospective import SprintRetrospective, RetroActionItem
from app.models.report import StakeholderReport
from app.models.notification import NotificationPreference, NotificationLog
from app.models.ai_assistant import AIChatSession, AIChatMessage
from app.models.gateway import APIKey, WebhookEndpoint
from app.models.compliance import ComplianceCheck, AuditLog

# Exposing Base directly makes Alembic environment configuration very easy
# by just importing Base from app.models

