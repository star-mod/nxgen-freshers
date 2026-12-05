from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import require_student
from app.models import Student
from app.schemas import ProfileUpdate, StudentRead

router = APIRouter(prefix="/students", tags=["students"])


@router.get("/me", response_model=StudentRead)
def me(user: Student = Depends(require_student)):
    return user


@router.patch("/me", response_model=StudentRead)
def update_profile(data: ProfileUpdate, user: Student = Depends(require_student), db: Session = Depends(get_db)):
    for key, value in data.model_dump(exclude_unset=True).items():
        if value is not None or key != "usn":
            setattr(user, key, value.lower() if key == "usn" and value else value)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Profile value is already in use")
    db.refresh(user)
    return user
