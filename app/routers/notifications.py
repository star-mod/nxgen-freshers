from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import require_admin
from app.dependencies import require_student
from app.models import Notification, Student

router = APIRouter(prefix="/notifications", tags=["notifications"])


@router.get("/me")
def my_notifications(student: Student = Depends(require_student), db: Session = Depends(get_db), limit: int = 20):
    limit = min(max(limit, 1), 100)
    rows = db.query(Notification).filter_by(student_id=student.id).order_by(Notification.created_at.desc()).limit(limit).all()
    return [{"id": row.id, "event_id": row.event_id, "type": row.type, "delivery_status": row.delivery_status,
             "sent_at": row.sent_at, "created_at": row.created_at} for row in rows]


@router.get("")
def list_notifications(admin=Depends(require_admin), db: Session = Depends(get_db), limit: int = 50):
    limit = min(max(limit, 1), 100)
    rows = db.query(Notification).order_by(Notification.created_at.desc()).limit(limit).all()
    return [{"id": row.id, "student_id": row.student_id, "event_id": row.event_id, "type": row.type,
             "channel": row.channel, "delivery_status": row.delivery_status, "sent_at": row.sent_at,
             "created_at": row.created_at, "failure_reason": row.failure_reason} for row in rows]
