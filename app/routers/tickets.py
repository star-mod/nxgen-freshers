import io
import uuid

import qrcode
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import require_student
from app.models import Registration, RegistrationStatus, Student
from app.security import hash_qr_token, make_qr_token

router = APIRouter(tags=["registrations"])


@router.get("/registrations/{registration_id}/ticket/qr.png")
def ticket_qr(registration_id: uuid.UUID, student: Student = Depends(require_student), db: Session = Depends(get_db)):
    registration = db.query(Registration).filter_by(id=registration_id, student_id=student.id).with_for_update().first()
    if not registration or registration.status != RegistrationStatus.confirmed:
        raise HTTPException(404, "Confirmed ticket not found")
    token = make_qr_token()
    registration.qr_token_hash = hash_qr_token(token)
    db.commit()
    image = qrcode.make(token)
    buffer = io.BytesIO()
    image.save(buffer, format="PNG")
    buffer.seek(0)
    return StreamingResponse(buffer, media_type="image/png", headers={"Cache-Control": "no-store"})
