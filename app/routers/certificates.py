import os
import uuid

from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import require_student
from app.models import Certificate, Event, Student

router = APIRouter(prefix="/certificates", tags=["certificates"])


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
