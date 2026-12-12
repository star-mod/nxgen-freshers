# NXGENVARSITY × PRERANA

Campus events portal for student event discovery, RSVP, QR attendance, feedback and certificates.

## Repository map

- `docs/` — shared product, frontend, backend, data model and API contract documents.
- `app/` — FastAPI backend service.
- `migrations/` — Alembic database migrations.
- `backend/README.md` — backend setup and current implementation status.
- `DEPLOYMENT.md` — short AWS demo deployment overview.
- `deploy/aws/` — isolated Docker Compose setup and host deployment guide for the AWS demo.

## Local development

1. Copy `.env.example` to `.env` in the repository root.
2. Start PostgreSQL and the API with `docker compose up --build` (the API is available on port 8000).
3. In a second terminal, run `npm install` and `npm run dev` to start the React app on port 5173. `VITE_USE_MOCKS=false` connects it to the API.
4. Create the first admin with `python -m app.bootstrap_admin --name "Portal Admin" --email admin@example.com` in a Python environment with `requirements.txt` installed.

See [backend setup](backend/README.md) for PostgreSQL, migrations, mail, admin bootstrap and production configuration. FastAPI serves interactive API docs at `/docs`.

The API contract in `docs/04-api-integration-contract.md` is the coordination source for the frontend integration; update it when route behavior changes.
