import secrets
import uuid
from datetime import datetime, timezone
from pathlib import Path

from fastapi import APIRouter, BackgroundTasks, Depends, File, HTTPException, UploadFile
from fastapi.responses import Response
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db
from app.dependencies import require_admin
from app.models import Attendance, Certificate, CertificateTemplate, Event, Notification, Registration, Student
from app.schemas import CertificatePreviewRequest, SendCertificatesRequest
from app.services.certificates import DEFAULT_NAME_FONT_SIZE, MAX_TEMPLATE_BYTES, inspect_certificate_template, render_personalized_certificate
from app.services.email import queue_email

router = APIRouter(prefix="/admin", tags=["admin certificates"])


def load_template(db: Session, event_id: uuid.UUID) -> CertificateTemplate:
    template = db.query(CertificateTemplate).filter_by(event_id=event_id).first()
    if not template:
        raise HTTPException(404, "Upload a certificate template for this event first")
    return template


@router.get("/certificate-events")
def certificate_events(admin=Depends(require_admin), db: Session = Depends(get_db)):
    rows = db.query(Event, func.count(Attendance.id)).join(
        Registration, Registration.event_id == Event.id
    ).join(
        Attendance, Attendance.registration_id == Registration.id
    ).group_by(Event.id).order_by(Event.ends_at.desc()).all()
    now = datetime.now(timezone.utc)
    return [{
        "id": event.id,
        "title": event.title,
        "ends_at": event.ends_at,
        "attendee_count": attendee_count,
        "issued_count": db.query(func.count(Certificate.id)).filter_by(event_id=event.id).scalar(),
        "sendable_count": max(0, attendee_count - db.query(func.count(Notification.id)).filter(
            Notification.event_id == event.id,
            Notification.type == "certificate_attached",
            Notification.delivery_status.in_(("pending", "sent")),
        ).scalar()),
        "eligible": event.ends_at <= now,
    } for event, attendee_count in rows]


@router.put("/events/{event_id}/certificate-template")
async def upload_template(
    event_id: uuid.UUID,
    file: UploadFile = File(...),
    admin=Depends(require_admin),
    db: Session = Depends(get_db),
):
    event = db.get(Event, event_id)
    if not event:
        raise HTTPException(404, "Event not found")
    if not file.filename or Path(file.filename).suffix.lower() != ".pdf":
        raise HTTPException(415, "Upload a single-page PDF file")
    pdf_data = await file.read(MAX_TEMPLATE_BYTES + 1)
    if len(pdf_data) > MAX_TEMPLATE_BYTES:
        raise HTTPException(413, "Certificate template must be 10 MB or smaller")
    try:
        page_width, page_height = inspect_certificate_template(pdf_data)
    except ValueError as exc:
        raise HTTPException(422, str(exc)) from exc

    if db.query(Notification).filter_by(event_id=event_id, type="certificate_attached", delivery_status="sent").first():
        raise HTTPException(409, "This event already has certificates delivered; its template is locked")

    template = db.query(CertificateTemplate).filter_by(event_id=event_id).first()
    if not template:
        template = CertificateTemplate(event_id=event_id)
        db.add(template)
    template.file_name = Path(file.filename).name[:255]
    template.pdf_data = pdf_data
    template.page_width = page_width
    template.page_height = page_height
    template.name_x = None
    template.name_y = None
    template.name_font_size = DEFAULT_NAME_FONT_SIZE
    db.commit()
    return {"event_id": event_id, "file_name": template.file_name, "page_width": page_width, "page_height": page_height}


@router.get("/events/{event_id}/certificate-template")
def get_template(event_id: uuid.UUID, admin=Depends(require_admin), db: Session = Depends(get_db)):
    template = load_template(db, event_id)
    return Response(
        content=template.pdf_data,
        media_type="application/pdf",
        headers={
            "Content-Disposition": "inline; filename=certificate-template.pdf",
            "X-Certificate-Name-Font-Size": str(template.name_font_size or DEFAULT_NAME_FONT_SIZE),
        },
    )


@router.post("/events/{event_id}/certificate-template/preview")
def preview_template(
    event_id: uuid.UUID,
    data: CertificatePreviewRequest,
    admin=Depends(require_admin),
    db: Session = Depends(get_db),
):
    template = load_template(db, event_id)
    try:
        pdf_data = render_personalized_certificate(
            template.pdf_data, data.sample_name, data.x_position, data.y_position, data.font_size
        )
    except ValueError as exc:
        raise HTTPException(422, str(exc)) from exc
    template.name_x = data.x_position
    template.name_y = data.y_position
    template.name_font_size = data.font_size
    db.commit()
    return Response(content=pdf_data, media_type="application/pdf", headers={"Content-Disposition": "inline; filename=certificate-preview.pdf"})


@router.post("/events/{event_id}/certificates/send")
def send_certificates(
    event_id: uuid.UUID,
    data: SendCertificatesRequest,
    background_tasks: BackgroundTasks,
    admin=Depends(require_admin),
    db: Session = Depends(get_db),
):
    event = db.get(Event, event_id)
    if not event:
        raise HTTPException(404, "Event not found")
    if event.ends_at > datetime.now(timezone.utc):
        raise HTTPException(409, "Certificates can be sent after the workshop has ended")
    template = load_template(db, event_id)
    attendees = db.query(Registration, Student).join(
        Attendance, Attendance.registration_id == Registration.id
    ).join(
        Student, Student.id == Registration.student_id
    ).filter(Registration.event_id == event_id).order_by(Student.full_name).all()
    if not attendees:
        raise HTTPException(409, "No checked-in students are eligible for certificates")

    template.name_x = data.x_position
    template.name_y = data.y_position
    template.name_font_size = data.font_size
    db.commit()
    certificate_dir = Path(settings.certificate_dir)
    certificate_dir.mkdir(parents=True, exist_ok=True)

    generated = 0
    queued = 0
    already_handled = 0
    for registration, student in attendees:
        certificate = db.query(Certificate).filter_by(student_id=student.id, event_id=event_id).first()
        latest_delivery = db.query(Notification).filter_by(
            student_id=student.id,
            event_id=event_id,
            type="certificate_attached",
        ).order_by(Notification.created_at.desc()).first()
        if latest_delivery and latest_delivery.delivery_status in {"pending", "sent"}:
            already_handled += 1
            continue

        if certificate:
            verification_id = certificate.verification_id
            certificate_pdf = render_personalized_certificate(
                template.pdf_data, student.full_name, data.x_position, data.y_position, data.font_size
            )
            file_path = certificate_dir / f"{verification_id}.pdf"
            file_path.write_bytes(certificate_pdf)
            certificate.file_path = str(file_path)
        else:
            verification_id = secrets.token_urlsafe(18)
            certificate_pdf = render_personalized_certificate(
                template.pdf_data, student.full_name, data.x_position, data.y_position, data.font_size
            )
            file_path = certificate_dir / f"{verification_id}.pdf"
            file_path.write_bytes(certificate_pdf)
            certificate = Certificate(
                student_id=student.id,
                event_id=event_id,
                file_path=str(file_path),
                verification_id=verification_id,
            )
            db.add(certificate)
            db.flush()
            generated += 1

        queue_email(
            background_tasks,
            db,
            student_id=student.id,
            event_id=event_id,
            recipient=student.email,
            notification_type="certificate_attached",
            subject=f"Your certificate: {event.title}",
            body=f"Hi {student.full_name},\n\nCongratulations on attending {event.title}. Your personalized certificate is attached to this email.\n\nVerification ID: {verification_id}",
            attachments=[(f"certificate-{verification_id}.pdf", certificate_pdf, "application/pdf")],
        )
        queued += 1

    return {"generated": generated, "queued": queued, "already_handled": already_handled}
