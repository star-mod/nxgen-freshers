import os
import secrets
import uuid
from datetime import datetime, timezone
from pathlib import Path

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException
from fastapi.responses import FileResponse
from reportlab.lib.pagesizes import landscape, letter
from reportlab.pdfgen import canvas
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.dependencies import require_admin, require_student
from app.models import Attendance, Certificate, Event, Registration, Student
from app.services.email import queue_email

router = APIRouter(prefix="/certificates", tags=["certificates"])


def generate_certificate(student: Student, event: Event, file_path: str, verification_id: str):
    Path(file_path).parent.mkdir(parents=True, exist_ok=True)
    page = landscape(letter)
    pdf = canvas.Canvas(file_path, pagesize=page)
    width, height = page
    pdf.setFont("Helvetica-Bold", 28)
    pdf.drawCentredString(width / 2, height - 130, "Certificate of Participation")
    pdf.setFont("Helvetica", 16)
    pdf.drawCentredString(width / 2, height - 200, "This certifies that")
    pdf.setFont("Helvetica-Bold", 24)
    pdf.drawCentredString(width / 2, height - 245, student.full_name)
    pdf.setFont("Helvetica", 15)
    pdf.drawCentredString(width / 2, height - 295, f"attended {event.title}")
    pdf.setFont("Helvetica", 10)
    pdf.drawCentredString(width / 2, 60, f"Verification ID: {verification_id}")
    pdf.save()


@router.post("/admin/events/{event_id}/generate")
def issue(event_id: uuid.UUID, background_tasks: BackgroundTasks, admin=Depends(require_admin), db: Session = Depends(get_db)):
    event = db.get(Event, event_id)
    if not event:
        raise HTTPException(404, "Event not found")
    if event.ends_at > datetime.now(timezone.utc):
        raise HTTPException(409, "Certificates can be generated after the event ends")
    registrations = db.query(Registration).join(Attendance).filter(Registration.event_id == event_id).all()
    issued = []
    recipients = []
    for registration in registrations:
        if db.query(Certificate).filter_by(event_id=event_id, student_id=registration.student_id).first():
            continue
        student = db.get(Student, registration.student_id)
        verification_id = secrets.token_urlsafe(18)
        file_path = os.path.join(settings.certificate_dir, f"{verification_id}.pdf")
        generate_certificate(student, event, file_path, verification_id)
        db.add(Certificate(student_id=student.id, event_id=event_id, file_path=file_path, verification_id=verification_id))
        issued.append(verification_id)
        recipients.append(student)
    db.commit()
    for student in recipients:
        queue_email(background_tasks, db, student_id=student.id, event_id=event.id, recipient=student.email,
                    notification_type="certificate_available", subject=f"Certificate available: {event.title}",
                    body=f"Your certificate for {event.title} is ready in the Certificates section of the student portal.")
    return {"issued": len(issued), "verification_ids": issued}


@router.get("/me")
def mine(student: Student = Depends(require_student), db: Session = Depends(get_db)):
    rows = db.query(Certificate).filter_by(student_id=student.id).all()
    return [{"id": row.id, "student_id": row.student_id, "student_name": student.full_name,
             "event_id": row.event_id, "event_title": db.get(Event, row.event_id).title,
             "college": student.college_name, "verification_id": row.verification_id,
             "issued_at": row.issued_at, "download_url": f"/certificates/{row.id}/download"} for row in rows]


@router.get("/{certificate_id}/download")
def download(certificate_id: uuid.UUID, student: Student = Depends(require_student), db: Session = Depends(get_db)):
    certificate = db.query(Certificate).filter_by(id=certificate_id, student_id=student.id).first()
    if not certificate or not os.path.exists(certificate.file_path):
        raise HTTPException(404, "Certificate not found")
    return FileResponse(certificate.file_path, media_type="application/pdf", filename="certificate.pdf")


@router.get("/{verification_id}/verify")
def verify_certificate(verification_id: str, db: Session = Depends(get_db)):
    certificate = db.query(Certificate).filter_by(verification_id=verification_id).first()
    if not certificate:
        raise HTTPException(404, "Certificate not found")
    student = db.get(Student, certificate.student_id)
    event = db.get(Event, certificate.event_id)
    return {"valid": True, "student_name": student.full_name, "event_id": event.id,
            "event_title": event.title, "college": student.college_name,
            "verification_id": certificate.verification_id, "issued_at": certificate.issued_at}
