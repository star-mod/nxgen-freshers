# Backend Specification

## Objective and stack

Build a modular FastAPI backend with PostgreSQL. Suggested stack: SQLAlchemy ORM, Pydantic validation, JWT, secure password hashing, Resend or SMTP, Python QR generation and PDF generation. The API serves the separate React frontend.

## Functional requirements

### Authentication and students

Implement student signup, login, email verification, password recovery and profile updates; JWT authentication and role-based authorization. Student fields: full name, email, phone, college, USN/registration number, branch and academic year. Support multiple colleges.

### Events

Admin-authorized create, edit, delete and publish/unpublish operations. Provide upcoming listing, detail, search and filters. Events include title, description, category, poster, start/end, venue, organizer, capacity, deadline, eligibility, optional target college list and status.

### RSVP and capacity

On RSVP, validate identity, event, registration window, duplicate status and capacity; create registration and opaque QR token; update seats atomically; send confirmation. Define waitlist and promotion policy. Use transactions and concurrency-safe capacity enforcement to prevent overbooking.

### QR attendance

Generate a unique QR for confirmed registration. Encode an opaque, unguessable token, never student personal information. Authorized scanners validate token/event association and record check-in once. Reject duplicate scans and provide attendance history/statistics.

### Email and notifications

Support account verification, registration confirmation/cancellation, one-day reminders, venue/schedule changes, feedback requests and certificate availability. Track delivery status/timestamps, handle failures and retries, and use environment variables for credentials.

### Feedback and certificates

Allow one feedback submission per student/event with rating, comments/answers and timestamp; provide admin reports and aggregate metrics. After the event, determine eligibility from attendance and configured rules, generate personalized PDFs, assign unique verification IDs, store records and notify students. Verification should disclose minimal information.

### Admin and analytics

Provide totals for students, events and registrations; event registrations; attendance rates and absentees; feedback metrics; certificate status; and CSV registration exports. Protect admin actions explicitly.

## API groups

Organize routes under /auth, /students, /events, /registrations, /attendance, /feedback, /certificates, /admin and /notifications. Publish OpenAPI documentation through FastAPI Swagger UI.

## Suggested structure

```text
app/ (main.py, database.py, config.py, models/, schemas/, routers/, services/, middleware/, utils/)
migrations/
tests/
requirements.txt
.env.example
```

## Security and quality

Hash passwords; never expose hashes or secrets. Validate inputs and use least-privilege role checks. Enforce uniqueness and referential integrity in PostgreSQL. Use transactions for registrations, capacity, check-in and certificate workflows. Add structured errors/logging, sensitive-endpoint rate limits and API tests. Use environment configuration, migrations and documented local setup.
