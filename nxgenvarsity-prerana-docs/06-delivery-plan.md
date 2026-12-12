# Delivery Plan

## Stage 1 ? Foundations

Agree on API contract, registration statuses, timezone, waitlist rules and roles. Establish repository structure, environment examples, database connection, migrations, status/error vocabulary and frontend design tokens.

## Stage 2 ? Accounts and discovery

Backend: student/admin auth, profile endpoints, event CRUD, listing and details. Frontend: responsive landing, auth, profile completion, event list and event details.

## Stage 3 ? RSVP and dashboard

Backend: transactional registration, seat accounting, cancellation and waitlist policy. Frontend: dashboard, RSVP states, My Registrations and cancellation. Connect service calls as endpoints become available.

## Stage 4 ? Attendance and communication

Backend: opaque QR token/ticket endpoint, scanner validation, duplicate check-in protection, confirmations and reminders. Frontend: QR ticket and coordinator/admin attendance views.

## Stage 5 ? Feedback, certificates and reporting

Backend: feedback, eligibility rules, PDF certificates, verification, analytics, exports and notification management. Frontend: feedback, certificates and admin management/reporting screens.

## Stage 6 ? Release readiness

Review role access, loading/error/empty states, responsive layouts, accessibility and environment setup. Document local setup, migrations, API behavior and deployment configuration. Run the checks agreed by the team and verify student/admin journeys.

## Definition of done

Every required student/admin journey has a working screen and API path. Capacity and duplicate rules hold under concurrent requests. Sensitive data and secrets are protected; QR reveals no student PII. Email, attendance, feedback and certificate flows expose status and failure handling. Frontend API URL is configurable without source edits, and docs/OpenAPI match the implemented contract.
