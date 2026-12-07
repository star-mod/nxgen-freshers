# Backend service

FastAPI service for the NXGENVARSITY × PRERANA event portal.

## Local setup

1. Install Python 3.11+ and PostgreSQL, or Docker Desktop.
2. Copy `.env.example` to `.env`; replace `JWT_SECRET_KEY` and `QR_TOKEN_PEPPER` with separate random secrets. Set SMTP values to enable account and event email.
3. Create the `nxgenvarsity` PostgreSQL database. With Docker Compose, the API container must use `postgresql+psycopg://postgres:postgres@db:5432/nxgenvarsity` as `DATABASE_URL`.
4. Create a virtual environment, install `requirements.txt`, then run `uvicorn app.main:app --reload`.
5. Create an administrator with `python -m app.bootstrap_admin --name "Portal Admin" --email admin@example.com` and enter a password when prompted. Use `--role coordinator` for a scanner account.
6. Open `/docs` for Swagger UI or `/health` for the health check.

Development currently creates tables at startup. Generate the initial migration with `alembic revision --autogenerate -m "initial schema"`, apply it with `alembic upgrade head`, then set `ENVIRONMENT=production` to disable automatic schema creation.

## Admin login

The backend does not create a default administrator or seed demo accounts. In backend mode (`VITE_USE_MOCKS=false`), sign in with the email and password entered when running `app.bootstrap_admin`; the password must contain at least 10 characters. The demo credentials shown by the frontend are mock-mode accounts and will not authenticate against the backend.

Run the bootstrap command from the repository root with `requirements.txt` installed and with `DATABASE_URL` pointing to the same database used by the API. For Docker Compose's local PostgreSQL setup, the host-side URL in `.env` should use `localhost:5432`.

## Current API scope

Student signup/login/profile, email verification and password reset endpoints, public published events and admin event CRUD, RSVP with FIFO waitlist/cancellation, ticket QR/check-in, attendee feedback, certificate issuing/download/verification, analytics, notification log and CSV exports. SMTP-backed account, registration and waitlist emails plus one-day event reminders and attendee feedback requests are implemented. Run `python -m app.run_automations` hourly from a scheduler for reminders and feedback requests. Email verification is optional in local development; production configuration requires it and blocks RSVP until verified. Event-change messages remain to be implemented. See root `docs/` for the full product contract.

## Current defaults

Events require timezone-aware timestamps. When capacity is reached, RSVPs enter a FIFO waitlist and are promoted on cancellation. Feedback and certificates are limited to checked-in attendees. Local development does not require email verification; production requires email verification and SMTP configuration.
