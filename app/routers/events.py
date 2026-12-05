import uuid
from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import func, or_
from sqlalchemy.orm import Session

from app.database import get_db
from app.dependencies import require_admin
from app.models import Event, EventStatus, Registration, RegistrationStatus
from app.schemas import EventCreate, EventPatch, EventRead

router = APIRouter(tags=["events"])


def serialize(db: Session, event: Event):
    taken = db.query(func.count(Registration.id)).filter(Registration.event_id == event.id, Registration.status == RegistrationStatus.confirmed).scalar()
    college = ", ".join(event.target_colleges) if event.target_colleges else "All Colleges"
    return EventRead.model_validate(event).model_copy(update={"seats_remaining": max(0, event.capacity - taken), "college": college})


@router.get("/events", response_model=list[EventRead])
def list_events(db: Session = Depends(get_db), q: str | None = None, category: str | None = None,
                college: str | None = None, starts_after: datetime | None = None, starts_before: datetime | None = None,
                limit: int = Query(20, ge=1, le=100), offset: int = Query(0, ge=0)):
    query = db.query(Event).filter(Event.status == EventStatus.published, Event.starts_at >= datetime.now(timezone.utc))
    if q:
        query = query.filter(or_(Event.title.ilike(f"%{q}%"), Event.description.ilike(f"%{q}%")))
    if category:
        query = query.filter(Event.category.ilike(category))
    if college:
        query = query.filter(or_(Event.target_colleges.is_(None), Event.target_colleges.contains([college.strip().lower()])))
    if starts_after:
        query = query.filter(Event.starts_at >= starts_after)
    if starts_before:
        query = query.filter(Event.starts_at <= starts_before)
    return [serialize(db, event) for event in query.order_by(Event.starts_at).offset(offset).limit(limit).all()]


@router.get("/events/{event_id}", response_model=EventRead)
def get_event(event_id: uuid.UUID, db: Session = Depends(get_db)):
    event = db.get(Event, event_id)
    if not event or event.status != EventStatus.published:
        raise HTTPException(404, "Event not found")
    return serialize(db, event)


@router.get("/admin/events", response_model=list[EventRead])
def list_admin_events(admin=Depends(require_admin), db: Session = Depends(get_db), limit: int = Query(100, ge=1, le=200), offset: int = Query(0, ge=0)):
    events = db.query(Event).order_by(Event.starts_at.desc()).offset(offset).limit(limit).all()
    return [serialize(db, event) for event in events]


@router.post("/admin/events", response_model=EventRead, status_code=201)
def create_event(data: EventCreate, admin=Depends(require_admin), db: Session = Depends(get_db)):
    if data.ends_at <= data.starts_at or data.registration_deadline > data.starts_at:
        raise HTTPException(422, "Event times or registration deadline are invalid")
    values = data.model_dump()
    college = (values.pop("college", None) or "").strip()
    if college and college.lower() not in {"all", "all colleges"} and not values.get("target_colleges"):
        values["target_colleges"] = [college.lower()]
    if values.get("poster_url"):
        values["poster_url"] = str(values["poster_url"])
    event = Event(**values, created_by_admin_id=admin.id)
    db.add(event)
    db.commit()
    db.refresh(event)
    return serialize(db, event)


@router.patch("/admin/events/{event_id}", response_model=EventRead)
def update_event(event_id: uuid.UUID, data: EventPatch, admin=Depends(require_admin), db: Session = Depends(get_db)):
    event = db.query(Event).filter_by(id=event_id).with_for_update().first()
    if not event:
        raise HTTPException(404, "Event not found")
    values = data.model_dump(exclude_unset=True)
    college = values.pop("college", None)
    if college is not None:
        normalized = college.strip().lower()
        values["target_colleges"] = None if normalized in {"", "all", "all colleges"} else [normalized]
    starts = values.get("starts_at", event.starts_at)
    ends = values.get("ends_at", event.ends_at)
    deadline = values.get("registration_deadline", event.registration_deadline)
    if ends <= starts or deadline > starts:
        raise HTTPException(422, "Event times or registration deadline are invalid")
    confirmed = db.query(func.count(Registration.id)).filter_by(event_id=event.id, status=RegistrationStatus.confirmed).scalar()
    if values.get("capacity", event.capacity) < confirmed:
        raise HTTPException(409, "Capacity cannot be lower than confirmed registrations")
    for key, value in values.items():
        if key == "poster_url" and value is not None:
            value = str(value)
        setattr(event, key, value)
    db.commit()
    db.refresh(event)
    return serialize(db, event)


@router.delete("/admin/events/{event_id}", status_code=204)
def delete_event(event_id: uuid.UUID, admin=Depends(require_admin), db: Session = Depends(get_db)):
    event = db.query(Event).filter_by(id=event_id).with_for_update().first()
    if not event:
        raise HTTPException(404, "Event not found")
    if db.query(Registration).filter(Registration.event_id == event_id).first():
        event.status = EventStatus.cancelled
    else:
        db.delete(event)
    db.commit()
