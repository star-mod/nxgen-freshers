import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field, HttpUrl, field_validator

from app.models import EventStatus, RegistrationStatus


class StudentCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=160)
    email: EmailStr
    password: str = Field(min_length=10, max_length=128)
    phone: str | None = None
    college_name: str = Field(default="Pending profile", max_length=200)
    usn: str | None = Field(default=None, max_length=80)
    branch: str | None = None
    academic_year: str | None = None


class StudentRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    full_name: str
    email: EmailStr
    phone: str | None
    college_name: str
    usn: str | None
    branch: str | None
    academic_year: str | None
    email_verified_at: datetime | None
    role: str = "student"
    profile_completed: bool = False


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class VerifyEmailRequest(BaseModel):
    email: EmailStr
    code: str = Field(pattern=r"^\d{4}$")


class ResendVerificationRequest(BaseModel):
    email: EmailStr


class ForgotPasswordRequest(BaseModel):
    email: EmailStr


class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str = Field(min_length=10, max_length=128)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    user: dict
    development_verification_code: str | None = None


class ProfileUpdate(BaseModel):
    full_name: str | None = Field(default=None, min_length=2, max_length=160)
    phone: str | None = None
    college_name: str | None = None
    usn: str | None = None
    branch: str | None = None
    academic_year: str | None = None


class EventCreate(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    description: str
    category: str = Field(max_length=80)
    poster_url: HttpUrl | None = None
    starts_at: datetime
    ends_at: datetime
    venue: str
    google_place_id: str = Field(min_length=1, max_length=255)
    organizer: str
    capacity: int = Field(gt=0)
    registration_deadline: datetime
    eligibility: str | None = None
    college: str | None = None
    target_colleges: list[str] | None = None
    status: EventStatus = EventStatus.draft

    @field_validator("starts_at", "ends_at", "registration_deadline")
    @classmethod
    def require_timezone(cls, value):
        if value.tzinfo is None or value.utcoffset() is None:
            raise ValueError("Timestamp must include a timezone offset")
        return value

    @field_validator("target_colleges")
    @classmethod
    def normalize_target_colleges(cls, value):
        return [college.strip().lower() for college in value if college.strip()] if value is not None else None


class EventPatch(BaseModel):
    title: str | None = Field(default=None, min_length=3, max_length=200)
    description: str | None = None
    category: str | None = None
    poster_url: HttpUrl | None = None
    starts_at: datetime | None = None
    ends_at: datetime | None = None
    venue: str | None = None
    google_place_id: str | None = Field(default=None, max_length=255)
    organizer: str | None = None
    capacity: int | None = Field(default=None, gt=0)
    registration_deadline: datetime | None = None
    eligibility: str | None = None
    college: str | None = None
    target_colleges: list[str] | None = None
    status: EventStatus | None = None

    @field_validator("starts_at", "ends_at", "registration_deadline")
    @classmethod
    def optional_timezone(cls, value):
        if value is not None and (value.tzinfo is None or value.utcoffset() is None):
            raise ValueError("Timestamp must include a timezone offset")
        return value

    @field_validator("target_colleges")
    @classmethod
    def normalize_target_colleges(cls, value):
        return [college.strip().lower() for college in value if college.strip()] if value is not None else None


class EventRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    title: str
    description: str
    category: str
    poster_url: str | None
    starts_at: datetime
    ends_at: datetime
    venue: str
    google_place_id: str | None = None
    organizer: str
    capacity: int
    registration_deadline: datetime
    eligibility: str | None
    college: str | None = None
    target_colleges: list[str] | None = None
    status: EventStatus
    seats_remaining: int | None = None


class RegistrationRead(BaseModel):
    registration_id: uuid.UUID
    event_id: uuid.UUID
    status: RegistrationStatus
    registered_at: datetime
    ticket_available: bool
    waitlist_position: int | None = None
    qr_token: str | None = None
    attendance_status: str = "not_attended"
    checked_in_at: datetime | None = None
    student_name: str | None = None
    event: EventRead | None = None
    intake_responses: dict | None = None


class RsvpRequest(BaseModel):
    intake_responses: dict[str, str] | None = None


class CheckInRequest(BaseModel):
    qr_token: str
    event_id: uuid.UUID | None = None


class FeedbackCreate(BaseModel):
    rating: int = Field(ge=1, le=5)
    comments: str | None = Field(default=None, max_length=5000)
    relevance: str | None = Field(default=None, max_length=80)


class CertificatePreviewRequest(BaseModel):
    x_position: float = Field(ge=0, le=1)
    y_position: float = Field(ge=0, le=1)
    sample_name: str = Field(default="Sample Student", min_length=2, max_length=160)
    font_size: int = Field(default=28, ge=10, le=48)


class SendCertificatesRequest(BaseModel):
    x_position: float = Field(ge=0, le=1)
    y_position: float = Field(ge=0, le=1)
    font_size: int = Field(default=28, ge=10, le=48)


class AnnouncementCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    message: str = Field(min_length=1, max_length=10000)


class FeedbackRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: uuid.UUID
    event_id: uuid.UUID
    rating: int
    comments: str | None
    submitted_at: datetime
    relevance: str | None = None
