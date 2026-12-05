import uuid

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import require_admin, require_student
from app.models import Attendance, Feedback, Registration, Student
from app.schemas import FeedbackCreate, FeedbackRead

router = APIRouter(tags=["feedback"])


@router.get("/feedback/me")
def mine(student: Student = Depends(require_student), db: Session = Depends(get_db)):
    rows = db.query(Feedback).filter_by(student_id=student.id).order_by(Feedback.submitted_at.desc()).all()
    return [{"id": row.id, "event_id": row.event_id, "rating": row.rating, "relevance": row.relevance,
             "comments": row.comments, "submitted_at": row.submitted_at} for row in rows]


@router.post("/events/{event_id}/feedback", response_model=FeedbackRead, status_code=201)
def submit(event_id: uuid.UUID, data: FeedbackCreate, student: Student = Depends(require_student), db: Session = Depends(get_db)):
    reg = db.query(Registration).filter_by(event_id=event_id, student_id=student.id).first()
    if not reg or not db.query(Attendance).filter_by(registration_id=reg.id).first():
        raise HTTPException(403, "Feedback is available to attendees")
    if db.query(Feedback).filter_by(event_id=event_id, student_id=student.id).first():
        raise HTTPException(409, "Feedback already submitted")
    row = Feedback(event_id=event_id, student_id=student.id, **data.model_dump())
    db.add(row)
    db.commit()
    db.refresh(row)
    return row


@router.get("/admin/events/{event_id}/feedback")
def report(event_id: uuid.UUID, admin=Depends(require_admin), db: Session = Depends(get_db)):
    rows = db.query(Feedback).filter_by(event_id=event_id).all()
    average = round(sum(row.rating for row in rows) / len(rows), 2) if rows else None
    return {"event_id": event_id, "response_count": len(rows), "average_rating": average,
            "items": [FeedbackRead.model_validate(row) for row in rows]}
