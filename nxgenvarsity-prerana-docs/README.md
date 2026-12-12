# NXGENVARSITY ? PRERANA ? Project Documentation

Documentation pack for the Freshers & Campus Events Portal. It captures product scope for the React frontend and separately developed FastAPI backend.

## Documents

- [Product overview](01-product-overview.md) ? audience, goals, roles and journeys.
- [Frontend specification](02-frontend-specification.md) ? pages, design and implementation requirements.
- [Backend specification](03-backend-specification.md) ? architecture, security, APIs and automation.
- [API integration contract](04-api-integration-contract.md) ? proposed API conventions for both developers to agree on.
- [Data model](05-data-model.md) ? entities, relationships and constraints.
- [Delivery plan](06-delivery-plan.md) ? implementation stages and completion checklist.

## Recommended stack

| Layer | Technology |
|---|---|
| Frontend | React, JavaScript, Tailwind CSS, React Router, Axios |
| Backend | Python, FastAPI, SQLAlchemy, Pydantic |
| Database | PostgreSQL |
| Authentication | JWT and secure password hashing |
| Email | Resend or SMTP |
| QR and certificates | Python QR library and PDF generation |
| Deployment | Vercel frontend, Render backend |

The route names and response shapes in the API contract are proposals, not claims about an existing implementation. Agree on them before wiring production calls. Frontend API base URL is configured through VITE_API_URL; local default: http://localhost:8000.
