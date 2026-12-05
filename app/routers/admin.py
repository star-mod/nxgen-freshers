import csv
import io

from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy import func
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import require_admin
from app.models import Attendance, Event, Feedback, Registration, RegistrationStatus, Student

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/analytics")
def analytics(admin=Depends(require_admin), db: Session = Depends(get_db)):
    return {
        "students": db.query(func.count(Student.id)).scalar(),
        "events": db.query(func.count(Event.id)).scalar(),
        "registrations": db.query(func.count(Registration.id)).filter(Registration.status != RegistrationStatus.cancelled).scalar(),
        "attendance_records": db.query(func.count(Attendance.id)).scalar(),
        "feedback_responses": db.query(func.count(Feedback.id)).scalar(),
    }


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
