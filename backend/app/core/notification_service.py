import requests
from typing import List, Dict, Any
from sqlalchemy.orm import Session
from app.models.notification import NotificationPreference, NotificationLog
from app.core.email_service import EmailService

class NotificationService:
    
    @staticmethod
    def send_notification(db: Session, project_id: int, alert_type: str, message: str, pref: NotificationPreference):
        """
        Routes the notification to the enabled channels based on project preferences.
        """
        # 1. In-App Notification (Always log it)
        if pref.in_app_enabled or True: # We always log it so the UI has a history
            in_app_log = NotificationLog(
                project_id=project_id,
                alert_type=alert_type,
                message=message,
                channel="InApp",
                status="Sent"
            )
            db.add(in_app_log)

        # 2. Slack Notification
        if pref.slack_enabled and pref.slack_webhook_url:
            slack_status = "Sent"
            try:
                if pref.slack_webhook_url == "mock" or pref.slack_webhook_url.startswith("http://localhost"):
                    print(f"[Slack Mock] Sent to {pref.slack_webhook_url}: {message}")
                else:
                    response = requests.post(
                        pref.slack_webhook_url,
                        json={"text": f"*{alert_type.upper()} ALERT*\n{message}"},
                        timeout=5
                    )
                    if response.status_code >= 400:
                        slack_status = "Failed"
            except Exception as e:
                print(f"Slack Error: {e}")
                slack_status = "Failed"
            
            db.add(NotificationLog(
                project_id=project_id,
                alert_type=alert_type,
                message=message,
                channel="Slack",
                status=slack_status
            ))

        # 3. Email Notification
        if pref.email_enabled and pref.alert_emails:
            email_status = "Sent"
            html_content = f"<h2>DevLens Alert: {alert_type.upper()}</h2><p>{message}</p>"
            success = EmailService.send_html_email(
                subject=f"DevLens Alert: {alert_type.capitalize()}",
                html_content=html_content,
                recipients=pref.alert_emails
            )
            if not success:
                email_status = "Failed"
                
            db.add(NotificationLog(
                project_id=project_id,
                alert_type=alert_type,
                message=message,
                channel="Email",
                status=email_status
            ))

        db.commit()


class AlertEngine:
    """
    Simulates scanning the DevLens system (burnout, security, risk)
    to generate heuristic alerts for the notification system.
    """
    @staticmethod
    def trigger_system_scan(db: Session, project_id: int, pref: NotificationPreference) -> List[Dict[str, str]]:
        # In a real system, this would query the DeveloperMetric, ScanResult, and Sprint tables.
        # Here we mock the heuristics to demonstrate the notification routing.
        
        simulated_alerts = [
            {
                "type": "Burnout",
                "message": "Alice Smith has reached RED burnout risk. She has pushed 14 after-hours commits this sprint."
            },
            {
                "type": "Security",
                "message": "CRITICAL vulnerability found in module `auth_service.py` (CVE-2026-1045)."
            },
            {
                "type": "Risk",
                "message": "Sprint 4 Burndown is off track. Only 45% of points completed with 80% of time elapsed."
            }
        ]
        
        for alert in simulated_alerts:
            NotificationService.send_notification(
                db=db,
                project_id=project_id,
                alert_type=alert.get("type"),
                message=alert.get("message"),
                pref=pref
            )
            
        return simulated_alerts
