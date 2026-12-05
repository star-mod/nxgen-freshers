# NXGENVARSITY × PRERANA

Campus events portal for student event discovery, RSVP, QR attendance, feedback and certificates.

## Repository map

- `docs/` — shared product, frontend, backend, data model and API contract documents.
- `app/` — FastAPI backend service.
- `migrations/` — Alembic database migrations.
- `backend/README.md` — backend setup and current implementation status.

## Getting started

See [backend setup](backend/README.md) for local configuration, PostgreSQL, admin bootstrap and API startup. FastAPI serves interactive API docs at `/docs`.

The API contract in `docs/04-api-integration-contract.md` is the coordination source for the frontend integration; update it when route behavior changes.
