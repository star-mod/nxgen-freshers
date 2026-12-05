from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import require_scanner
from app.models import Attendance, Event, EventStatus, Registration, RegistrationStatus
from app.schemas import CheckInRequest
from app.security import hash_qr_token

router = APIRouter(prefix="/attendance", tags=["attendance"])


@router.post("/check-in")
def check_in(data: CheckInRequest, admin=Depends(require_scanner), db: Session = Depends(get_db)):
    query = db.query(Registration).filter_by(qr_token_hash=hash_qr_token(data.qr_token), status=RegistrationStatus.confirmed)
    if data.event_id:
        query = query.filter(Registration.event_id == data.event_id)
    reg = query.with_for_update().first()
    if not reg:
        raise HTTPException(404, "Ticket is invalid", headers={"X-Error-Code": "INVALID_TICKET"})
    event = db.get(Event, reg.event_id)
    if not event or event.status in (EventStatus.cancelled, EventStatus.draft):
        raise HTTPException(409, "Attendance is unavailable for this event")
    if db.query(Attendance).filter_by(registration_id=reg.id).first():
        raise HTTPException(409, "Ticket has already been checked in", headers={"X-Error-Code": "ALREADY_CHECKED_IN"})
    row = Attendance(registration_id=reg.id, checked_in_at=datetime.now(timezone.utc), checked_in_by_admin_id=admin.id)
    db.add(row)
    db.commit()
    return {"status": "checked_in", "checked_in_at": row.checked_in_at, "student_name": reg.student.full_name,
            "event": {"id": str(event.id), "title": event.title}}
