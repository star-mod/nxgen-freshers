"""Run hourly from a scheduler to send event reminders and feedback requests."""
from datetime import datetime, timedelta, timezone

from app.config import settings
from app.database import SessionLocal
from app.models import Attendance, Event, EventStatus, Notification, Registration, RegistrationStatus
from app.services.email import deliver_email


def enqueue_once(db, student, event, kind: str, subject: str, body: str):
    previous = db.query(Notification).filter(
        Notification.student_id == student.id,
        Notification.event_id == event.id,
        Notification.type == kind,
        Notification.delivery_status.in_(("pending", "sent")),
    ).first()
    if previous:
        return False
    notification = Notification(student_id=student.id, event_id=event.id, type=kind, delivery_status="pending")
    db.add(notification)
    db.commit()
    db.refresh(notification)
    deliver_email(notification.id, student.email, subject, body)
    return True


def run():
    now = datetime.now(timezone.utc)
    sent = 0
    with SessionLocal() as db:
        upcoming = db.query(Event).filter(Event.status == EventStatus.published, Event.starts_at > now, Event.starts_at <= now + timedelta(hours=24)).all()
        for event in upcoming:
            registrations = db.query(Registration).filter_by(event_id=event.id, status=RegistrationStatus.confirmed).all()
            for registration in registrations:
                student = registration.student
                sent += enqueue_once(db, student, event, "event_reminder", f"Tomorrow: {event.title}",
                                     f"Reminder: {event.title} starts at {event.starts_at.isoformat()} at {event.venue}. Open the student portal for your QR ticket.")

        completed = db.query(Event).filter(Event.ends_at <= now, Event.ends_at >= now - timedelta(days=7), Event.status != EventStatus.cancelled).all()
        for event in completed:
            registrations = db.query(Registration).join(Attendance).filter(Registration.event_id == event.id).all()
            for registration in registrations:
                student = registration.student
                link = f"{settings.frontend_url.rstrip('/')}/feedback/{event.id}"
                sent += enqueue_once(db, student, event, "feedback_request", f"Share feedback: {event.title}",
                                     f"Thanks for attending {event.title}. Please share your feedback: {link}")
    print(f"Automation run complete; queued/delivered {sent} messages.")


if __name__ == "__main__":
    run()
