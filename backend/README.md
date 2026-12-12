# Backend service

FastAPI service for the NXGENVARSITY × PRERANA event portal.

## Local setup

### Docker stack with Mailpit (recommended)

This isolated stack uses its own PostgreSQL volume and sends all development email to Mailpit. It reuses the API source in `../app`; it does not use the root `docker-compose.yml` stack.

1. Install and start Docker Desktop. If it is installed under `~/Applications` rather than `/Applications`, add its CLI tools to the current terminal session:

   ```sh
   export DOCKER_APP="$HOME/Applications/Docker.app"
   if [ -d /Applications/Docker.app ]; then export DOCKER_APP=/Applications/Docker.app; fi
   export PATH="$DOCKER_APP/Contents/Resources/bin:$PATH"
   export DOCKER_CLI_PLUGIN_EXTRA_DIRS="$DOCKER_APP/Contents/Resources/cli-plugins"
   ```

2. From this directory, copy `.env.example` to `.env`. Change the two development secrets to unique random strings.
3. Start the stack with `docker compose up --build`.
4. Open the API at `http://localhost:8000/docs` and the Mailpit inbox at `http://localhost:8025`.
5. Set the frontend to `VITE_API_URL=http://localhost:8000` and `VITE_USE_MOCKS=false` to connect it to this API.

The API is configured to use Mailpit at `mailpit:1025`; no Gmail credentials are needed for local development. Emails are captured in the Mailpit web inbox and are not delivered to real recipients. The API creates development tables on startup. Stop the stack with `docker compose down`; database data remains in its named volume. To delete that data too, use `docker compose down --volumes`.

The email sender uses STARTTLS when the SMTP server advertises it. If SMTP authentication is configured, STARTTLS is required before credentials are sent. Mailpit's local unauthenticated SMTP connection does not need TLS.

To use Gmail for a real deployment, configure SMTP in the deployed backend environment with a Gmail App Password. Do not put Gmail credentials in this local Mailpit setup or commit them.

### Run without Docker

1. Install Python 3.11+ and PostgreSQL, or Docker Desktop.
2. Copy `.env.example` to `.env`; replace `JWT_SECRET_KEY` and `QR_TOKEN_PEPPER` with separate random secrets. Set SMTP values to enable account, event, and first-login email.
3. Create the `nxgenvarsity` PostgreSQL database. With Docker Compose, the API container must use `postgresql+psycopg://postgres:postgres@db:5432/nxgenvarsity` as `DATABASE_URL`.
4. Create a virtual environment, install `requirements.txt`, then run `uvicorn app.main:app --reload`.
5. Create an administrator with `python -m app.bootstrap_admin --name "Portal Admin" --email admin@example.com` and enter a password when prompted. Admins can manage workshops, review student registrations and scan tickets; students use the public signup flow.
6. Open `/docs` for Swagger UI or `/health` for the health check.

Apply database changes with `alembic upgrade head`. Development can create missing tables at startup; production requires migrations to be applied before starting the API. The Docker image includes the Alembic configuration and migration files for deployment release commands.

## Email and Google Maps

The backend sends student welcome emails once after the first successful login and includes the admin-authored venue label and Google Maps directions link in RSVP and waitlist emails. Event records persist only the Google place ID; the directions link is generated when needed, and Google-provided names and addresses are not stored. Email delivery uses the configured SMTP sender. Configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USERNAME`, `SMTP_PASSWORD`, and `EMAIL_FROM` in the backend deployment environment. Without a configured sender, welcome email delivery is skipped; configure SMTP before students sign in. The first-login welcome email is retried on a later login if SMTP delivery fails.

To send through the admin's Gmail account, enable 2-Step Verification and create a Google App Password. Set `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=587`, and use that Gmail address for `SMTP_USERNAME` and `EMAIL_FROM`; put the App Password in `SMTP_PASSWORD`. Do not use the Gmail sign-in password. The portal admin password and Gmail App Password are separate credentials. Put these values in local `.env` for development and in the backend service's secret environment settings for deployment; never commit either secret.

The frontend event editor uses Google Places Autocomplete, restricted to India, to select an event location. Keep the widget's Google attribution visible. Enable Maps JavaScript API and Places API (New) in Google Cloud, then set `VITE_GOOGLE_MAPS_API_KEY` in the frontend build environment. Restrict the key by HTTP referrer to the deployed site and local development origin; do not commit a key to the repository.

## Admin login

The backend does not create a default administrator or seed demo accounts. In backend mode (`VITE_USE_MOCKS=false`), sign in with the email and password entered when running `app.bootstrap_admin`; the password must contain at least 10 characters. The demo credentials shown by the frontend are mock-mode accounts and will not authenticate against the backend.

Run the bootstrap command from the repository root with `requirements.txt` installed and with `DATABASE_URL` pointing to the same database used by the API. For Docker Compose's local PostgreSQL setup, the host-side URL in `.env` should use `localhost:5432`.

## Current API scope

Student signup/login/profile, email verification and password reset endpoints, public published events and admin event CRUD, RSVP with FIFO waitlist/cancellation, ticket QR/check-in, attendee feedback, certificate template upload/preview/personalized PDF email/download/verification, analytics, notification log and CSV exports. SMTP-backed account, registration and waitlist emails plus one-day event reminders and attendee feedback requests are implemented. Run `python -m app.run_automations` hourly from a scheduler for reminders and feedback requests. Email verification is optional in local development; production configuration requires it and blocks RSVP until verified. Event-change messages remain to be implemented. See root `docs/` for the full product contract and [`../deploy/aws/README.md`](../deploy/aws/README.md) for the short demo deployment.

## Current defaults

Events require timezone-aware timestamps. When capacity is reached, RSVPs enter a FIFO waitlist and are promoted on cancellation. Feedback and certificates are limited to checked-in attendees. Local development does not require email verification; production requires email verification and SMTP configuration.
