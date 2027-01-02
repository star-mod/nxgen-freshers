import smtplib
import re
from datetime import datetime, timezone
from email.message import EmailMessage
from urllib.parse import urlencode

from app.config import settings
from app.database import SessionLocal
from app.models import Notification, Student


def format_event_location(event):
    maps_url = None
    if event.google_place_id:
        maps_url = "https://www.google.com/maps/search/?" + urlencode({
            "api": "1",
            "query": event.venue,
            "query_place_id": event.google_place_id,
        })
    return (
        f"Venue: {event.venue}\n"
        f"Google Maps: {maps_url or 'Map link unavailable'}"
    )


def deliver_email(notification_id, recipient: str, subject: str, body: str, attachments=None):
    with SessionLocal() as db:
        notification = db.get(Notification, notification_id)
        if not notification:
            return
        if not all((settings.smtp_host, settings.email_from)):
            notification.delivery_status = "skipped"
            notification.failure_reason = "Email provider is not configured"
            if notification.type == "first_login_welcome":
                student = db.get(Student, notification.student_id)
                if student:
                    student.welcome_email_queued_at = None
            db.commit()
            return
        message = EmailMessage()
        message["From"] = settings.email_from
        message["To"] = recipient
        message["Subject"] = subject
        message.set_content(body)
        for filename, content, content_type in attachments or []:
            maintype, subtype = content_type.split("/", 1)
            message.add_attachment(content, maintype=maintype, subtype=subtype, filename=filename)
        try:
            with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=15) as smtp:
                smtp.ehlo()
                if smtp.has_extn("starttls"):
                    smtp.starttls()
                    smtp.ehlo()
                elif settings.smtp_username:
                    raise RuntimeError("Authenticated SMTP requires STARTTLS")
                if settings.smtp_username:
                    smtp.login(settings.smtp_username, settings.smtp_password or "")
                smtp.send_message(message)
            notification.delivery_status = "sent"
            notification.sent_at = datetime.now(timezone.utc)
        except Exception:
            notification.delivery_status = "failed"
            notification.failure_reason = "SMTP delivery failed"
        if notification.type == "first_login_welcome":
            student = db.get(Student, notification.student_id)
            if student:
                student.welcome_email_queued_at = None
                if notification.delivery_status == "sent":
                    student.welcome_email_sent_at = notification.sent_at
        db.commit()


def queue_email(background_tasks, db, *, student_id, event_id, recipient: str, notification_type: str, subject: str, body: str, attachments=None):
    safe_body = re.sub(r"([?&]token=)[^&\s]+", r"\1[redacted]", body)
    if notification_type == "account_verification":
        safe_body = re.sub(r"(?i)(verification code is:\s*)\d{4}\b", r"\1[redacted]", safe_body)
    notification = Notification(student_id=student_id, event_id=event_id, type=notification_type, title=subject,
                                message=safe_body, channel="email", delivery_status="pending")
    db.add(notification)
    db.commit()
    db.refresh(notification)
    background_tasks.add_task(deliver_email, notification.id, recipient, subject, body, attachments)
    return notification
