import unittest
from datetime import datetime, timezone
from types import SimpleNamespace
from unittest.mock import MagicMock, patch

from fastapi import BackgroundTasks
from sqlalchemy import create_engine, func
from sqlalchemy.orm import sessionmaker

from app.config import settings
from app.models import Admin, Notification, Student
from app.routers.auth import login
from app.schemas import EventCreate, LoginRequest
from app.security import hash_password
from app.services.email import deliver_email, format_event_location


class EmailWorkflowTests(unittest.TestCase):
    def setUp(self):
        self.engine = create_engine("sqlite://")
        for table in (Student.__table__, Admin.__table__, Notification.__table__):
            table.create(self.engine)
        self.session_factory = sessionmaker(bind=self.engine, autoflush=False, expire_on_commit=False)
        self.session = self.session_factory()
        self.student = Student(
            full_name="Test Student",
            email="student@example.com",
            college_name="Test College",
            password_hash=hash_password("test-password-123"),
        )
        self.session.add(self.student)
        self.session.commit()
        self.old_smtp_host = settings.smtp_host
        self.old_email_from = settings.email_from
        self.old_jwt_secret_key = settings.jwt_secret_key
        settings.smtp_host = "smtp.example.com"
        settings.email_from = "portal@example.com"
        settings.jwt_secret_key = "test-jwt-secret-key-that-is-at-least-32-bytes"

    def tearDown(self):
        settings.smtp_host = self.old_smtp_host
        settings.email_from = self.old_email_from
        settings.jwt_secret_key = self.old_jwt_secret_key
        self.session.close()
        self.engine.dispose()

    def test_welcome_email_is_sent_once_after_first_successful_login(self):
        payload = LoginRequest(email="student@example.com", password="test-password-123")

        first_response = login(payload, BackgroundTasks(), self.session)
        notification = self.session.query(Notification).filter_by(type="first_login_welcome").one()
        smtp = MagicMock()
        smtp.__enter__.return_value = smtp
        with patch("app.services.email.SessionLocal", side_effect=self.session_factory):
            with patch("app.services.email.smtplib.SMTP", return_value=smtp):
                deliver_email(notification.id, self.student.email, notification.title, notification.message)

        self.session.refresh(self.student)
        self.assertIsNotNone(self.student.welcome_email_sent_at)
        second_response = login(payload, BackgroundTasks(), self.session)
        self.assertEqual(first_response.role, "student")
        self.assertEqual(second_response.role, "student")
        count = self.session.query(func.count(Notification.id)).filter_by(
            student_id=self.student.id,
            type="first_login_welcome",
        ).scalar()
        self.assertEqual(count, 1)

    def test_failed_welcome_email_is_retried_on_later_login(self):
        payload = LoginRequest(email="student@example.com", password="test-password-123")
        login(payload, BackgroundTasks(), self.session)
        notification = self.session.query(Notification).filter_by(type="first_login_welcome").one()
        smtp = MagicMock()
        smtp.__enter__.return_value = smtp
        smtp.starttls.side_effect = OSError("SMTP unavailable")
        with patch("app.services.email.SessionLocal", side_effect=self.session_factory):
            with patch("app.services.email.smtplib.SMTP", return_value=smtp):
                deliver_email(notification.id, self.student.email, notification.title, notification.message)

        self.session.refresh(self.student)
        self.assertIsNone(self.student.welcome_email_sent_at)
        self.assertIsNone(self.student.welcome_email_queued_at)
        login(payload, BackgroundTasks(), self.session)
        count = self.session.query(func.count(Notification.id)).filter_by(
            student_id=self.student.id,
            type="first_login_welcome",
        ).scalar()
        self.assertEqual(count, 2)

    def test_location_format_generates_maps_link_from_place_id_without_address(self):
        event = SimpleNamespace(
            venue="BMS College of Engineering",
            google_place_id="ChIJexample",
        )

        details = format_event_location(event)

        self.assertIn("BMS College of Engineering", details)
        self.assertIn("https://www.google.com/maps/search/?", details)
        self.assertIn("query_place_id=ChIJexample", details)
        self.assertNotIn("Bull Temple Road", details)

    def test_certificate_email_attaches_personalized_pdf(self):
        notification = Notification(
            student_id=self.student.id,
            type="certificate_attached",
            title="Your certificate",
            delivery_status="pending",
        )
        self.session.add(notification)
        self.session.commit()
        self.session.refresh(notification)
        smtp = MagicMock()
        smtp.__enter__.return_value = smtp
        with patch("app.services.email.SessionLocal", side_effect=self.session_factory):
            with patch("app.services.email.smtplib.SMTP", return_value=smtp):
                deliver_email(
                    notification.id,
                    self.student.email,
                    notification.title,
                    "Your certificate is attached.",
                    attachments=[("certificate-demo.pdf", b"%PDF-demo", "application/pdf")],
                )

        sent_message = smtp.send_message.call_args.args[0]
        attachment = list(sent_message.iter_attachments())[0]
        self.assertEqual(attachment.get_filename(), "certificate-demo.pdf")
        self.assertEqual(attachment.get_payload(decode=True), b"%PDF-demo")
        self.session.refresh(notification)
        self.assertEqual(notification.delivery_status, "sent")

    def test_new_events_require_a_selected_maps_location(self):
        with self.assertRaises(ValueError):
            EventCreate(
                title="Workshop",
                description="A test workshop",
                category="workshop",
                starts_at=datetime(2027, 1, 15, 10, tzinfo=timezone.utc),
                ends_at=datetime(2027, 1, 15, 12, tzinfo=timezone.utc),
                venue="BMS College of Engineering",
                organizer="NxGenVarsity",
                capacity=50,
                registration_deadline=datetime(2027, 1, 14, 10, tzinfo=timezone.utc),
            )


if __name__ == "__main__":
    unittest.main()
