# Frontend Specification

## Objective and visual direction

Build a complete responsive React application using JavaScript and Tailwind CSS. The visual direction is premium, modern and futuristic: midnight navy with electric blue, cyan and violet accents; strong typography; polished event cards; subtle motion; and accessible focus states. Support phone, tablet and desktop, and respect reduced-motion preferences.

## Student pages

1. **Landing:** NXGENVARSITY ? PRERANA branding, introduction, Explore Events CTA, event previews, programme information, reasons to join, contact and social footer.
2. **Authentication:** signup, login, forgot password, email verification and profile completion.
3. **Dashboard:** welcome, upcoming registrations, events attended, pending feedback, available certificates and recent notifications.
4. **Events:** searchable and filterable by category, date and college; show poster, summary, status, seats and registration action.
5. **Event details:** description, date/time, venue, organizer/speaker, eligibility, deadline and availability; RSVP action.
6. **My registrations:** registrations, status, event details, ticket access and permitted cancellation.
7. **QR ticket:** scannable QR, registration ID, student/event information and attendance status.
8. **Feedback:** rating, event questions, comments and submission confirmation.
9. **Certificates:** completed events, preview, download and verification ID.

## Admin interface

Role-protected screens for overview statistics, event management, registered student lists, attendance monitoring, feedback analytics, certificate management and notification management.

## Architecture and requirements

- Use React Router, shared student/admin layouts and reusable components.
- Organize code into components/, pages/, layouts/, services/, hooks/, context/, assets/ and utils/.
- Use Axios through a centralized API client. Read VITE_API_URL from environment configuration; provide .env.example with VITE_API_URL=http://localhost:8000.
- Use Context or a suitable state manager for auth and shared session state.
- Keep mock data isolated and easy to remove when APIs are ready.
- Validate forms and show field errors, loading, success and recoverable API errors.
- Do not hardcode credentials or sensitive configuration.
- Essential buttons must work and report the result.

## Required UI states

Event lists: loading, populated, no matches and API failure. Registration: open, already registered, full/waitlisted, deadline passed, submitting, confirmed and failed. Tickets: loading, available, invalid/cancelled and attendance recorded. Forms: invalid, submitting, success and server error. Downloads: available, preparing, downloaded and unavailable.

## Acceptance checklist

- All required student/admin routes navigate and enforce role access.
- Layouts work on mobile, tablet and desktop.
- Forms show validation and API states.
- API base URL is environment-configurable and components/design tokens are consistent.
