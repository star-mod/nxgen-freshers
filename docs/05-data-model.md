# Data Model

Suggested PostgreSQL relational model. Adjust exact column names/types while preserving constraints and business rules.

## Entities

- **Student:** id (UUID/PK), full_name, normalized email (unique), phone, college_name, USN (unique when present), branch, academic_year, password_hash, email_verified_at, welcome_email_sent_at, welcome_email_queued_at, created_at, updated_at, is_active.
- **Admin:** id, name, unique email, password_hash, role, permissions, created_at, is_active.
- **Event:** id, title, description, category, poster_url, starts_at, ends_at, venue, google_place_id, organizer, capacity, registration_deadline, eligibility, status, created_by_admin_id (FK), timestamps. Admins author the venue label and select a Google Maps place; persist only its place ID, then generate directions links when needed. Do not persist Google-provided names or addresses. Capacity must be positive and dates valid.
- **Registration:** id, student_id (FK), event_id (FK), registered_at, status (confirmed/waitlisted/cancelled), QR token hash or secure token reference, optional waitlist_position. Unique (student_id,event_id); index event/status and student/date.
- **Attendance:** id, registration_id (FK), checked_in_at, status, checked_in_by_admin_id (FK, nullable). Unique registration_id prevents duplicate check-in.
- **Feedback:** id, student_id (FK), event_id (FK), rating, comments, optional structured answers, submitted_at. Unique (student_id,event_id); constrain rating (for example 1?5).
- **Certificate:** id, student_id (FK), event_id (FK), file URL/storage key, unique unguessable verification_id, issued_at, status. Unique student/event unless multiple certificate types are supported.
- **Notification:** id, optional student_id/event_id FKs, type, channel, delivery_status, provider_message_id, sent_at, created_at, sanitized failure_reason.
- **AccountToken:** id, student_id (FK), purpose (email verification or password reset), unique token hash, expiry, use time and creation time. Raw action tokens are sent to the student and are never stored in the database.

## Relationships

Student and Event each have many Registrations. A Registration has zero or one Attendance. Student and Event each have many Feedback and Certificates. Notifications may relate to a student and/or event. Admin creates Events and may record Attendance.

## Constraints and indexes

Use deliberate FK delete behavior; preserve history with soft delete/restrict for referenced records. Enforce unique normalized email, unique USN where provided, one registration and one feedback per student/event, positive capacity and valid rating. Index event start/status, registration event/status and student/date, and certificate verification ID. Use transactions/row locks or another concurrency-safe capacity strategy. Store QR token hashes where practical; QR contents must not contain personal data.
