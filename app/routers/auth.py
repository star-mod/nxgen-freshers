import logging
import secrets
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import AccountToken, Admin, Role, Student
from app.schemas import ForgotPasswordRequest, LoginRequest, ResetPasswordRequest, StudentCreate, StudentRead, TokenResponse, VerifyEmailRequest
from app.security import create_access_token, hash_action_token, hash_password, verify_password
from app.services.email import queue_email

from app.config import settings
router = APIRouter(prefix="/auth", tags=["auth"])
logger = logging.getLogger(__name__)


@router.post("/register", response_model=TokenResponse, status_code=201)
def register(data: StudentCreate, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    email = data.email.lower()
    if db.query(Student).filter(Student.email == email).first():
        raise HTTPException(409, "Email is already registered", headers={"X-Error-Code": "EMAIL_EXISTS"})
    if data.usn and db.query(Student).filter(Student.usn == data.usn).first():
        raise HTTPException(409, "USN is already registered", headers={"X-Error-Code": "USN_EXISTS"})
    student_data = data.model_dump(exclude={"password"})
    student_data["email"] = email
    if not (student_data.get("college_name") or "").strip():
        student_data["college_name"] = "Pending profile"
    for key in ("phone", "usn", "branch", "academic_year"):
        if not (student_data.get(key) or "").strip():
            student_data[key] = None
    student = Student(**student_data, password_hash=hash_password(data.password))
    db.add(student)
    db.commit()
    db.refresh(student)
    raw_token = secrets.token_urlsafe(32)
    db.add(AccountToken(student_id=student.id, purpose="verify_email", token_hash=hash_action_token(raw_token), expires_at=datetime.now(timezone.utc) + timedelta(hours=24)))
    db.commit()
    link = f"{settings.frontend_url.rstrip('/')}/verify-email?token={raw_token}"
    queue_email(background_tasks, db, student_id=student.id, event_id=None, recipient=student.email,
                notification_type="account_verification", subject="Verify your student account",
                body=f"Hi {student.full_name}, verify your account within 24 hours: {link}")
    user = StudentRead.model_validate(student).model_dump(mode="json")
    return TokenResponse(access_token=create_access_token(str(student.id), "student"), role="student", user=user,
                         development_verification_token=raw_token if settings.environment == "development" and not (settings.smtp_host and settings.email_from) else None)


@router.post("/login", response_model=TokenResponse)
def login(data: LoginRequest, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    email = data.email.lower()
    user = db.query(Student).filter(Student.email == email).first()
    if user and verify_password(data.password, user.password_hash) and user.is_active:
        now = datetime.now(timezone.utc)
        if not (settings.smtp_host and settings.email_from):
            logger.warning("Skipped first-login welcome email for student %s because SMTP is not configured", user.id)
        else:
            claimed = db.query(Student).filter(
                Student.id == user.id,
                Student.welcome_email_sent_at.is_(None),
                or_(
                    Student.welcome_email_queued_at.is_(None),
                    Student.welcome_email_queued_at < now - timedelta(minutes=15),
                ),
            ).update({Student.welcome_email_queued_at: now}, synchronize_session=False)
            db.commit()
            if claimed:
                queue_email(
                    background_tasks,
                    db,
                    student_id=user.id,
                    event_id=None,
                    recipient=user.email,
                    notification_type="first_login_welcome",
                    subject="Welcome to NXGENVARSITY",
                    body=f"Hi {user.full_name},\n\nWelcome to NXGENVARSITY! Your account is ready. Explore upcoming campus events and RSVP to the workshops that interest you.\n\nWe’re glad you’re here.",
                )
        profile = StudentRead.model_validate(user).model_dump(mode="json")
        return TokenResponse(access_token=create_access_token(str(user.id), "student"), role="student", user=profile)
    admin = db.query(Admin).filter(Admin.email == email).first()
    if admin and verify_password(data.password, admin.password_hash) and admin.is_active and admin.role == Role.admin:
        role = admin.role.value
        return TokenResponse(access_token=create_access_token(str(admin.id), role), role=role,
                             user={"id": str(admin.id), "name": admin.name, "full_name": admin.name,
                                   "email": admin.email, "role": role, "profile_completed": True})
    raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Incorrect email or password")


@router.post("/logout")
def logout():
    # JWT access tokens expire naturally; clients must discard the token on logout.
    return {"message": "Logged out. Discard the access token on the client."}


@router.post("/verify-email")
def verify_email(data: VerifyEmailRequest, db: Session = Depends(get_db)):
    record = db.query(AccountToken).filter_by(token_hash=hash_action_token(data.token), purpose="verify_email", used_at=None).first()
    if not record or record.expires_at <= datetime.now(timezone.utc):
        raise HTTPException(400, "Verification link is invalid or expired")
    student = db.get(Student, record.student_id)
    record.used_at = datetime.now(timezone.utc)
    student.email_verified_at = record.used_at
    db.commit()
    return {"verified": True, "message": "Email verified."}


@router.post("/forgot-password")
def forgot_password(data: ForgotPasswordRequest, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    student = db.query(Student).filter_by(email=data.email.lower()).first()
    development_token = None
    if student:
        raw_token = secrets.token_urlsafe(32)
        db.add(AccountToken(student_id=student.id, purpose="reset_password", token_hash=hash_action_token(raw_token), expires_at=datetime.now(timezone.utc) + timedelta(hours=1)))
        db.commit()
        link = f"{settings.frontend_url.rstrip('/')}/reset-password?token={raw_token}"
        queue_email(background_tasks, db, student_id=student.id, event_id=None, recipient=student.email,
                    notification_type="password_reset", subject="Reset your password", body=f"Reset your password within one hour: {link}")
        if settings.environment == "development" and not (settings.smtp_host and settings.email_from):
            development_token = raw_token
    result = {"message": "If an account exists for that email, password reset instructions will be sent."}
    if development_token:
        result["development_reset_token"] = development_token
    return result


@router.post("/reset-password")
def reset_password(data: ResetPasswordRequest, db: Session = Depends(get_db)):
    record = db.query(AccountToken).filter_by(token_hash=hash_action_token(data.token), purpose="reset_password", used_at=None).first()
    if not record or record.expires_at <= datetime.now(timezone.utc):
        raise HTTPException(400, "Reset link is invalid or expired")
    student = db.get(Student, record.student_id)
    student.password_hash = hash_password(data.new_password)
    record.used_at = datetime.now(timezone.utc)
    db.commit()
    return {"reset": True}
