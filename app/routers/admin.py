import csv
import io
import os
import secrets
import uuid
from datetime import datetime, timezone
from pathlib import Path

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy import func
from sqlalchemy.orm import Session
from reportlab.lib.pagesizes import landscape, letter
from reportlab.pdfgen import canvas

from app.config import settings
from app.database import get_db
from app.dependencies import require_admin, require_staff
from app.models import Attendance, Certificate, Event, Feedback, Registration, RegistrationStatus, Student
from app.schemas import AnnouncementCreate, IssueCertificateRequest
from app.services.email import queue_email

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/analytics")
def analytics(admin=Depends(require_admin), db: Session = Depends(get_db)):
    confirmed = db.query(func.count(Registration.id)).filter(Registration.status == RegistrationStatus.confirmed).scalar()
    attended = db.query(func.count(Attendance.id)).scalar()
    rating = db.query(func.avg(Feedback.rating)).scalar()
    return {"total_students": db.query(func.count(Student.id)).scalar(),
            "total_events": db.query(func.count(Event.id)).scalar(),
            "total_registrations": confirmed, "total_attended": attended,
            "attendance_rate": round(attended / confirmed * 100) if confirmed else 0,
            "average_rating": round(float(rating), 1) if rating else 0.0,
            "total_certificates": db.query(func.count(Certificate.id)).scalar()}


@router.get("/registrations")
def all_registrations(staff=Depends(require_staff), db: Session = Depends(get_db)):
    rows = db.query(Registration, Student, Event, Attendance).join(
        Student, Student.id == Registration.student_id
    ).join(
        Event, Event.id == Registration.event_id
    ).outerjoin(
        Attendance, Attendance.registration_id == Registration.id
    ).order_by(
        Registration.registered_at.desc()
    ).all()
    return [{"registration_id": reg.id, "student_id": student.id, "student_name": student.full_name,
             "student_email": student.email, "student_phone": student.phone, "student_usn": student.usn,
             "student_college": student.college_name, "student_branch": student.branch,
             "student_academic_year": student.academic_year, "event_id": event.id,
             "event": {"id": event.id, "title": event.title, "starts_at": event.starts_at, "venue": event.venue},
             "intake_responses": reg.intake_responses or {}, "status": reg.status.value,
             "registered_at": reg.registered_at, "attendance_status": "attended" if attendance else "not_attended",
             "checked_in_at": attendance.checked_in_at if attendance else None}
            for reg, student, event, attendance in rows]


@router.get("/events/{event_id}/registrations.csv")
def export_registrations(event_id: str, admin=Depends(require_admin), db: Session = Depends(get_db)):
    rows = db.query(Registration, Student).join(Student, Student.id == Registration.student_id).filter(Registration.event_id == event_id).all()
    stream = io.StringIO()
    writer = csv.writer(stream)
    writer.writerow(["registration_id", "full_name", "email", "college", "USN", "status", "registered_at"])
    for reg, student in rows:
        writer.writerow([reg.id, student.full_name, student.email, student.college_name, student.usn or "", reg.status.value, reg.registered_at.isoformat()])
    stream.seek(0)
    return StreamingResponse(iter([stream.getvalue()]), media_type="text/csv", headers={"Content-Disposition": f"attachment; filename=event-{event_id}-registrations.csv"})


@router.get("/events/{event_id}/registrations")
def event_registrations(event_id: str, admin=Depends(require_admin), db: Session = Depends(get_db)):
    rows = db.query(Registration, Student, Attendance).join(Student, Student.id == Registration.student_id).outerjoin(Attendance, Attendance.registration_id == Registration.id).filter(Registration.event_id == event_id).all()
    return [{"registration_id": reg.id, "student_id": student.id, "full_name": student.full_name,
             "email": student.email, "college_name": student.college_name, "usn": student.usn,
             "status": reg.status.value, "registered_at": reg.registered_at,
             "attendance_status": "present" if attendance else "absent", "checked_in_at": attendance.checked_in_at if attendance else None}
            for reg, student, attendance in rows]


@router.get("/feedback")
def all_feedback(admin=Depends(require_admin), db: Session = Depends(get_db)):
    rows = db.query(Feedback, Student, Event).join(Student, Student.id == Feedback.student_id).join(Event, Event.id == Feedback.event_id).order_by(Feedback.submitted_at.desc()).all()
    return [{"id": feedback.id, "event_id": event.id, "event_title": event.title,
             "student_id": student.id, "student_name": student.full_name, "rating": feedback.rating,
             "relevance": feedback.relevance, "comments": feedback.comments, "submitted_at": feedback.submitted_at}
            for feedback, student, event in rows]


@router.get("/certificates")
def all_certificates(admin=Depends(require_admin), db: Session = Depends(get_db)):
    rows = db.query(Certificate, Student, Event).join(Student, Student.id == Certificate.student_id).join(Event, Event.id == Certificate.event_id).all()
    return [{"id": cert.id, "student_id": student.id, "student_name": student.full_name,
             "event_id": event.id, "event_title": event.title, "college": student.college_name,
             "verification_id": cert.verification_id, "issued_at": cert.issued_at, "status": "issued"}
            for cert, student, event in rows]


@router.post("/certificates/issue", status_code=201)
def issue_certificate(data: IssueCertificateRequest, background_tasks: BackgroundTasks, admin=Depends(require_admin), db: Session = Depends(get_db)):
    registration = db.query(Registration).filter_by(id=data.registration_id).first()
    if not registration or not db.query(Attendance).filter_by(registration_id=registration.id).first():
        raise HTTPException(409, "Certificate requires an attended registration")
    event = db.get(Event, registration.event_id)
    if event.ends_at > datetime.now(timezone.utc):
        raise HTTPException(409, "Certificates can be issued after the event ends")
    certificate = db.query(Certificate).filter_by(student_id=registration.student_id, event_id=registration.event_id).first()
    if not certificate:
        student = db.get(Student, registration.student_id)
        verification_id = secrets.token_urlsafe(18)
        file_path = os.path.join(settings.certificate_dir, f"{verification_id}.pdf")
        Path(file_path).parent.mkdir(parents=True, exist_ok=True)
        page = landscape(letter); width, height = page
        pdf = canvas.Canvas(file_path, pagesize=page)
        pdf.setFont("Helvetica-Bold", 28); pdf.drawCentredString(width / 2, height - 130, "Certificate of Participation")
        pdf.setFont("Helvetica", 16); pdf.drawCentredString(width / 2, height - 200, "This certifies that")
        pdf.setFont("Helvetica-Bold", 24); pdf.drawCentredString(width / 2, height - 245, student.full_name)
        pdf.setFont("Helvetica", 15); pdf.drawCentredString(width / 2, height - 295, f"attended {event.title}")
        pdf.setFont("Helvetica", 10); pdf.drawCentredString(width / 2, 60, f"Verification ID: {verification_id}"); pdf.save()
        certificate = Certificate(student_id=student.id, event_id=event.id, file_path=file_path, verification_id=verification_id)
        db.add(certificate); db.commit(); db.refresh(certificate)
        queue_email(background_tasks, db, student_id=student.id, event_id=event.id, recipient=student.email,
                    notification_type="certificate_available", subject=f"Certificate available: {event.title}",
                    body=f"Your certificate for {event.title} is ready in the student portal.")
    return {"id": certificate.id, "student_id": certificate.student_id, "event_id": certificate.event_id,
            "verification_id": certificate.verification_id, "status": "issued"}


@router.post("/notifications", status_code=202)
def broadcast(data: AnnouncementCreate, background_tasks: BackgroundTasks, admin=Depends(require_admin), db: Session = Depends(get_db)):
    title = data.title.strip()
    message = data.message.strip()
    if not title or not message:
        raise HTTPException(422, "Title and message are required")
    students = db.query(Student).filter(Student.is_active.is_(True)).all()
    notifications = []
    for student in students:
        notifications.append(queue_email(background_tasks, db, student_id=student.id, event_id=None,
                                         recipient=student.email, notification_type="announcement",
                                         subject=title, body=message))
        notifications[-1].title = title
        notifications[-1].message = message
    db.commit()
    return {"accepted": len(notifications), "title": title, "message": message}
