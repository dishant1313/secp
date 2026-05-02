import os
import smtplib
from email.message import EmailMessage
from typing import List

class EmailService:
    @staticmethod
    def send_html_email(subject: str, html_content: str, recipients: List[str]) -> bool:
        """
        Sends an HTML email using the configured SMTP server.
        Requires environment variables: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS.
        If not configured, it will simulate a successful send for development.
        """
        smtp_host = os.getenv("SMTP_HOST")
        smtp_port = os.getenv("SMTP_PORT")
        smtp_user = os.getenv("SMTP_USER")
        smtp_pass = os.getenv("SMTP_PASS")
        
        if not smtp_host:
            print(f"[EmailService - Simulation] Sending email '{subject}' to {recipients}")
            print("To enable real sending, set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS in your environment.")
            return True

        try:
            msg = EmailMessage()
            msg.set_content("Please enable HTML to view this message.")
            msg.add_alternative(html_content, subtype='html')
            
            msg['Subject'] = subject
            msg['From'] = smtp_user or "noreply@devlens.io"
            msg['To'] = ", ".join(recipients)
            
            # Connect to SMTP server
            port = int(smtp_port) if smtp_port else 587
            server = smtplib.SMTP(smtp_host, port)
            server.starttls()
            
            if smtp_user and smtp_pass:
                server.login(smtp_user, smtp_pass)
                
            server.send_message(msg)
            server.quit()
            
            print(f"[EmailService - Production] Successfully sent email '{subject}' to {recipients}")
            return True
            
        except Exception as e:
            print(f"[EmailService - Error] Failed to send email: {e}")
            return False
