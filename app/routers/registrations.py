import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Response
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database import get_db
from app.config import settings
from app.dependencies import require_student
from app.models import Attendance, Event, EventStatus, Registration, RegistrationStatus, Student
from app.schemas import RegistrationRead, RsvpRequest
from app.security import hash_qr_token, make_qr_token
from app.services.email import format_event_location, queue_email

router = APIRouter(tags=["registrations"])


def waitlist_position(db: Session, registration: Registration):
    if registration.status != RegistrationStatus.waitlisted:
        return None
    return db.query(func.count(Registration.id)).filter(
        Registration.event_id == registration.event_id,
        Registration.status == RegistrationStatus.waitlisted,
        Registration.registered_at <= registration.registered_at,
    ).scalar()


def registration_payload(db: Session, registration: Registration, *, qr_token: str | None = None):
    attendance = db.query(Attendance).filter_by(registration_id=registration.id).first()
    event = db.get(Event, registration.event_id)
    return RegistrationRead(
        registration_id=registration.id,
        event_id=registration.event_id,
        status=registration.status,
        registered_at=registration.registered_at,
        ticket_available=registration.status == RegistrationStatus.confirmed,
        waitlist_position=waitlist_position(db, registration),
        qr_token=qr_token,
        attendance_status="attended" if attendance else "not_attended",
        checked_in_at=attendance.checked_in_at if attendance else None,
        student_name=registration.student.full_name,
        event=event,
        intake_responses=registration.intake_responses,
    )


@router.post("/events/{event_id}/registrations", response_model=RegistrationRead, status_code=201)
def rsvp(event_id: uuid.UUID, background_tasks: BackgroundTasks, data: RsvpRequest | None = None,
         student: Student = Depends(require_student), db: Session = Depends(get_db)):
    if settings.require_verified_email and not student.email_verified_at:
        raise HTTPException(403, "Verify your email before registering for events", headers={"X-Error-Code": "EMAIL_NOT_VERIFIED"})
    event = db.query(Event).filter(Event.id == event_id).with_for_update().first()
    now = datetime.now(timezone.utc)
    if not event or event.status != EventStatus.published:
        raise HTTPException(404, "Event not found")
    if event.registration_deadline <= now or event.starts_at <= now:
        raise HTTPException(409, "Registration is closed", headers={"X-Error-Code": "REGISTRATION_CLOSED"})
    reg = db.query(Registration).filter_by(student_id=student.id, event_id=event.id).first()
    if reg and reg.status != RegistrationStatus.cancelled:
        raise HTTPException(409, "Already registered", headers={"X-Error-Code": "ALREADY_REGISTERED"})
    confirmed = db.query(func.count(Registration.id)).filter_by(event_id=event.id, status=RegistrationStatus.confirmed).scalar()
    token = make_qr_token() if confirmed < event.capacity else None
    state = RegistrationStatus.confirmed if token else RegistrationStatus.waitlisted
    if reg:
        reg.status, reg.registered_at, reg.qr_token_hash = state, now, hash_qr_token(token) if token else None
        reg.intake_responses = data.intake_responses if data else None
    else:
        reg = Registration(student_id=student.id, event_id=event.id, registered_at=now, status=state,
                           qr_token_hash=hash_qr_token(token) if token else None,
                           intake_responses=data.intake_responses if data else None)
        db.add(reg)
    db.commit()
    db.refresh(reg)
    if state == RegistrationStatus.confirmed:
        subject = f"Registration confirmed: {event.title}"
        body = (
            f"Hi {student.full_name},\n\nCongratulations! Your place at {event.title} is confirmed. "
            "Welcome to the event. Open your registrations in the student portal to display your QR ticket.\n\n"
            f"Event time: {event.starts_at.isoformat()}\n{format_event_location(event)}"
        )
        queue_email(background_tasks, db, student_id=student.id, event_id=event.id, recipient=student.email,
                    notification_type="registration_confirmation", subject=subject, body=body)
    else:
        queue_email(background_tasks, db, student_id=student.id, event_id=event.id, recipient=student.email,
                    notification_type="waitlist_confirmation", subject=f"Waitlisted: {event.title}",
                    body=f"Hi {student.full_name},\n\nThe event is currently full. You are on the waitlist at position {waitlist_position(db, reg)}. We will notify you if a seat opens.\n\n{format_event_location(event)}")
    return RegistrationRead(registration_id=reg.id, event_id=reg.event_id, status=reg.status, registered_at=reg.registered_at,
                            ticket_available=bool(token), waitlist_position=waitlist_position(db, reg), qr_token=token)


@router.get("/registrations/me", response_model=list[RegistrationRead])
def my_registrations(student: Student = Depends(require_student), db: Session = Depends(get_db)):
    rows = db.query(Registration).filter(Registration.student_id == student.id).order_by(Registration.registered_at.desc()).all()
    return [registration_payload(db, registration) for registration in rows]


@router.get("/registrations/{registration_id}/ticket")
def get_ticket(registration_id: uuid.UUID, response: Response, student: Student = Depends(require_student), db: Session = Depends(get_db)):
    reg = db.query(Registration).filter_by(id=registration_id, student_id=student.id).with_for_update().first()
    if not reg or reg.status != RegistrationStatus.confirmed:
        raise HTTPException(404, "Confirmed ticket not found")
    # Reissue an opaque token whenever the ticket is retrieved; previously displayed QR codes stop working.
    token = make_qr_token()
    reg.qr_token_hash = hash_qr_token(token)
    db.commit()
    response.headers["Cache-Control"] = "no-store"
    return registration_payload(db, reg, qr_token=token).model_dump(mode="json") | {
        "student_name": student.full_name,
        "student_email": student.email,
    }


@router.delete("/registrations/{registration_id}", status_code=204)
def cancel(registration_id: uuid.UUID, background_tasks: BackgroundTasks, student: Student = Depends(require_student), db: Session = Depends(get_db)):
    reg = db.query(Registration).filter_by(id=registration_id, student_id=student.id).first()
    if not reg or reg.status == RegistrationStatus.cancelled:
        raise HTTPException(404, "Registration not found")
    event = db.query(Event).filter_by(id=reg.event_id).with_for_update().first()
    reg = db.query(Registration).filter_by(id=registration_id, student_id=student.id).with_for_update().first()
    if not reg or reg.status == RegistrationStatus.cancelled:
        raise HTTPException(404, "Registration not found")
    if event and event.starts_at <= datetime.now(timezone.utc):
        raise HTTPException(409, "Registration cannot be cancelled after the event starts")
    promoted_student = None
    if reg.status == RegistrationStatus.confirmed:
        reg.status = RegistrationStatus.cancelled
        reg.qr_token_hash = None
        next_reg = db.query(Registration).filter_by(event_id=reg.event_id, status=RegistrationStatus.waitlisted).order_by(Registration.registered_at).with_for_update().first()
        if next_reg:
            next_reg.status = RegistrationStatus.confirmed
            next_reg.qr_token_hash = hash_qr_token(make_qr_token())
            promoted_student = db.get(Student, next_reg.student_id)
    else:
        reg.status = RegistrationStatus.cancelled
    db.commit()
    queue_email(background_tasks, db, student_id=student.id, event_id=reg.event_id, recipient=student.email,
                notification_type="registration_cancellation", subject=f"Registration cancelled: {event.title}",
                body=f"Your registration for {event.title} has been cancelled.")
    if promoted_student:
        queue_email(background_tasks, db, student_id=promoted_student.id, event_id=event.id, recipient=promoted_student.email,
                    notification_type="waitlist_promoted", subject=f"A seat opened: {event.title}",
                    body=f"Hi {promoted_student.full_name}, a seat opened for {event.title}. Your registration is confirmed. Open the student portal to display your QR ticket.")
