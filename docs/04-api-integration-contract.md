# API Integration Contract (Proposed)

This is a coordination draft. Confirm paths, field names, status codes and response envelopes with the backend developer before treating it as final.

## Conventions

- Frontend base URL comes from VITE_API_URL; local default: http://localhost:8000.
- JSON bodies use application/json; exports may return text/csv or application/pdf.
- Use ISO 8601 timestamps with offsets and document event timezone.
- Use a consistent error shape, e.g. {"detail":"Registration is closed","code":"REGISTRATION_CLOSED"}.
- Paginate collections with documented limit/offset or cursor parameters.
- Protected calls use Authorization: Bearer <access_token>; never put tokens in URLs.
- Return explicit business statuses instead of making the frontend infer them.

## Suggested endpoint map

| Method | Path | Purpose | Access |
|---|---|---|---|
| POST | /auth/register | Create student account | Public |
| POST | /auth/login | Authenticate | Public |
| POST | /auth/verify-email | Verify email token | Public |
| POST | /auth/forgot-password | Request reset | Public |
| POST | /auth/reset-password | Reset password | Public |
| GET/PATCH | /students/me | Read/update profile | Student |
| GET | /events | Search/list events | Public or signed-in (decide) |
| GET | /events/{event_id} | Event details | Public or signed-in (decide) |
| POST | /events/{event_id}/registrations | RSVP | Student |
| GET | /registrations/me | Own registrations | Student |
| DELETE | /registrations/{id} | Cancel if permitted | Owner/admin |
| GET | /registrations/{id}/ticket | Ticket payload/image | Owner/admin |
| GET | /registrations/{id}/ticket/qr.png | Fresh QR ticket image | Owner |
| POST | /attendance/check-in | Validate QR/check in | Coordinator/admin |
| POST | /events/{id}/feedback | Submit feedback | Attended student |
| GET | /certificates/me | Own certificates | Student |
| GET | /certificates/{verification_id}/verify | Verify certificate | Public/minimal |
| GET/POST/PATCH/DELETE | /admin/events... | Manage events | Admin |
| GET | /admin/analytics | Dashboard metrics | Admin |

## Example RSVP response (proposed)

```json
{"registration_id":"reg_123","event_id":"evt_456","status":"confirmed","registered_at":"2026-12-05T12:00:00+05:30","ticket_available":true,"waitlist_position":null,"qr_token":"opaque-one-time-token"}
```

## Example event card (proposed)

```json
{"id":"evt_456","title":"Design Thinking Workshop","category":"workshop","starts_at":"2027-01-15T10:00:00+05:30","venue":"Main Auditorium","poster_url":"https://example.invalid/poster.jpg","capacity":120,"seats_remaining":18,"registration_deadline":"2027-01-12T23:59:00+05:30","status":"published"}
```

## Frontend behavior

Centralize Axios configuration, auth headers and error normalization. On 401, clear session and route to login; on 403, explain access denial. Show business states such as full, closed and duplicate registration. Keep mocks behind the same service interfaces as live calls. Backend seat counts/statuses are authoritative.

Event listing accepts `q`, `category`, `college`, `starts_after`, `starts_before`, `limit` and `offset`. Events may have `target_colleges`; an unset list means open to all colleges. Error responses use `{ "detail": ..., "code": ... }`.
