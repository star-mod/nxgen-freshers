from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from starlette.exceptions import HTTPException as StarletteHTTPException

from app import models  # noqa: F401 - registers ORM models with Base metadata
from app.config import settings
from app.database import Base, engine
from app.routers import admin, admin_certificates, attendance, auth, certificates, events, feedback, notifications, registrations, students, tickets

app = FastAPI(title=settings.app_name, version="0.1.0", description="Campus events, RSVP, attendance and certificate API")
app.add_middleware(CORSMiddleware, allow_origins=settings.cors_origin_list, allow_credentials=True,
                   allow_methods=["*"], allow_headers=["*"], expose_headers=["X-Certificate-Name-Font-Size"])

frontend_dir = Path(__file__).resolve().parent.parent / "frontend"
SPA_EXCLUDED_PATHS = {"/docs", "/docs/oauth2-redirect", "/openapi.json", "/redoc", "/health"}


@app.middleware("http")
async def serve_frontend_routes(request: Request, call_next):
    path = request.url.path
    is_browser_navigation = "text/html" in request.headers.get("accept", "").lower()
    is_static_file = Path(path).suffix or path.startswith("/assets/")
    if (
        frontend_dir.is_dir()
        and request.method == "GET"
        and is_browser_navigation
        and path not in SPA_EXCLUDED_PATHS
        and not is_static_file
    ):
        return FileResponse(frontend_dir / "index.html")
    return await call_next(request)

for router in (auth.router, students.router, events.router, registrations.router, tickets.router,
               attendance.router, feedback.router, certificates.router, admin.router, admin_certificates.router,
               notifications.router):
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


if frontend_dir.is_dir():
    app.mount("/", StaticFiles(directory=frontend_dir, html=True), name="frontend")
