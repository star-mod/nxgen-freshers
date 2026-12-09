import unittest
import uuid
from datetime import datetime, timezone
from types import SimpleNamespace
from unittest.mock import MagicMock

from fastapi import HTTPException

from app.dependencies import require_admin, require_staff
from app.models import RegistrationStatus, Role
from app.routers.admin import all_registrations


class StaffAccessTests(unittest.TestCase):
    def test_coordinators_can_read_staff_data_but_not_admin_actions(self):
        coordinator = object()

        self.assertIs(require_staff((coordinator, Role.coordinator)), coordinator)
        with self.assertRaises(HTTPException):
            require_admin((coordinator, Role.coordinator))
        with self.assertRaises(HTTPException):
            require_staff((object(), Role.student))

    def test_registration_list_includes_student_profile_and_all_rsvp_answers(self):
        registration_id = uuid.uuid4()
        student_id = uuid.uuid4()
        event_id = uuid.uuid4()
        registered_at = datetime(2026, 12, 9, tzinfo=timezone.utc)
        registration = SimpleNamespace(
            id=registration_id,
            student_id=student_id,
            event_id=event_id,
            status=RegistrationStatus.confirmed,
            registered_at=registered_at,
            intake_responses={"why_join": "Learn cloud", "expectations": "Hands-on lab"},
        )
        student = SimpleNamespace(
            id=student_id,
            full_name="Test Student",
            email="student@example.com",
            phone="+911234567890",
            usn="1RV26CS001",
            college_name="Test College",
            branch="Computer Science",
            academic_year="First Year",
        )
        event = SimpleNamespace(
            id=event_id,
            title="Cloud Workshop",
            starts_at=registered_at,
            venue="Main Auditorium",
        )
        query = MagicMock()
        query.join.return_value = query
        query.outerjoin.return_value = query
        query.order_by.return_value = query
        query.all.return_value = [(registration, student, event, None)]
        db = MagicMock()
        db.query.return_value = query

        rows = all_registrations(staff=object(), db=db)

        self.assertEqual(rows[0]["student_email"], "student@example.com")
        self.assertEqual(rows[0]["student_phone"], "+911234567890")
        self.assertEqual(rows[0]["student_branch"], "Computer Science")
        self.assertEqual(rows[0]["intake_responses"]["expectations"], "Hands-on lab")
        self.assertNotIn("qr_token", rows[0])


if __name__ == "__main__":
    unittest.main()
