# API Integration Contract

This contract is implemented by the FastAPI backend and consumed by the React service layer. Update both this file and the implementation when changing a route or response shape.

## Conventions

- Frontend base URL comes from VITE_API_URL; local default: http://localhost:8000.
- Set VITE_USE_MOCKS=false in the root `.env` to use FastAPI instead of demo data.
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
| POST | /auth/verify-email | Verify a four-digit email code | Public |
| POST | /auth/resend-verification | Resend an email verification code | Public |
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
| POST | /attendance/check-in | Validate QR/check in | Admin |
| POST | /events/{id}/feedback | Submit feedback | Attended student |
| GET | /certificates/me | Own certificates | Student |
| GET | /certificates/{verification_id}/verify | Verify certificate | Public/minimal |
| GET/POST/PATCH/DELETE | /admin/events... | Manage events | Admin |
| GET | /admin/analytics | Dashboard metrics | Admin |
| GET | /admin/registrations | Admin registration list | Admin |
| GET | /admin/feedback | Feedback report | Admin |
| GET | /admin/certificates | Certificate list | Admin |
| GET | /admin/certificate-events | List workshops with checked-in attendees | Admin |
| PUT | /admin/events/{event_id}/certificate-template | Upload/replace single-page PDF template | Admin |
| GET | /admin/events/{event_id}/certificate-template | Download the current template PDF | Admin |
| POST | /admin/events/{event_id}/certificate-template/preview | Return a sample PDF with the name at the selected normalized position and font size | Admin |
| POST | /admin/events/{event_id}/certificates/send | Generate and email personalized PDFs to checked-in attendees using the approved name position and font size | Admin |
| POST | /admin/notifications | Broadcast an announcement | Admin |

## RSVP response

```json
{"registration_id":"reg_123","event_id":"evt_456","status":"confirmed","registered_at":"2026-12-05T12:00:00+05:30","ticket_available":true,"waitlist_position":null,"qr_token":"opaque-one-time-token"}
```

Registration returns `{ "access_token", "token_type", "role", "user" }` and, only in development without configured SMTP, `development_verification_code`. Email verification accepts `{ "email": "student@example.com", "code": "0427" }`; codes expire after 10 minutes and allow at most five attempts. Resend accepts `{ "email": "student@example.com" }`, with a 60-second cooldown and five-send hourly limit. Login returns `{ "access_token", "token_type", "role", "user" }`. RSVP accepts `{ "intake_responses": { ... } }`. Check-in accepts `{ "qr_token": "..." }`; an event ID is optional because the token resolves to its event. Feedback accepts `rating`, `relevance` and `comments`.

The RSVP token is returned at registration. Fetching the ticket JSON or QR image rotates the token, making previous QR codes invalid. The client should display the newest ticket without caching it.

## Event card response

```json
{"id":"evt_456","title":"Design Thinking Workshop","category":"workshop","starts_at":"2027-01-15T10:00:00+05:30","venue":"Main Auditorium","google_place_id":"ChIJexample","poster_url":"https://example.invalid/poster.jpg","capacity":120,"seats_remaining":18,"registration_deadline":"2027-01-12T23:59:00+05:30","status":"published"}
```

Admin event creation requires an admin-authored `venue` label and a `google_place_id` selected through Google Maps. Only the place ID is persisted; Maps directions links are generated from it when displayed or emailed. RSVP and waitlist emails include the venue label and Google Maps link.

Admins can read `/admin/registrations`, which includes student profile fields and all RSVP intake responses, and use `/attendance/check-in` to record attendance. Student accounts cannot access admin or attendance endpoints.

## Frontend behavior

Centralize Axios configuration, auth headers and error normalization. On 401, clear session and route to login; on 403, explain access denial. Show business states such as full, closed and duplicate registration. Keep mocks behind the same service interfaces as live calls. Backend seat counts/statuses are authoritative.

Students may skip verification after signup, but RSVP requires a verified email. The website sends unverified students to the verification page when they start an RSVP; after code verification it returns them to the event so they can continue.

Event listing accepts `q`, `category`, `college`, `starts_after`, `starts_before`, `limit` and `offset`. Events may have `target_colleges`; an unset list means open to all colleges. Error responses use `{ "detail": ..., "code": ... }`.
