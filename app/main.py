from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from app import models  # noqa: F401 - registers ORM models with Base metadata
from app.config import settings
from app.database import Base, engine
from app.routers import admin, attendance, auth, certificates, events, feedback, notifications, registrations, students, tickets

app = FastAPI(title=settings.app_name, version="0.1.0", description="Campus events, RSVP, attendance and certificate API")
app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origin_list, allow_credentials=True,
                   allow_methods=["*"], allow_headers=["*"])

for router in (auth.router, students.router, events.router, registrations.router, tickets.router,
               attendance.router, feedback.router, certificates.router, admin.router, notifications.router):
    app.include_router(router)


@app.exception_handler(StarletteHTTPException)
async def http_error(request: Request, exc: StarletteHTTPException):
    code = (exc.headers or {}).get("X-Error-Code", "HTTP_ERROR")
    return JSONResponse(status_code=exc.status_code, content={"detail": exc.detail, "code": code}, headers=exc.headers)


@app.on_event("startup")
def startup():
    if settings.environment == "development":
        Base.metadata.create_all(bind=engine)


@app.get("/health", tags=["system"])
def health():
    return {"status": "ok"}
