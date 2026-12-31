import asyncio
import unittest
from datetime import datetime, time, timedelta, timezone

from core.entities import AgentConfig, CallSession
from usecase.booking_service import BookingService


class ExclusionViolationError(Exception):
    pass


class FakeRepo:
    def __init__(self):
        self.appointments = []
        self.notifications = []

    async def get_booking_settings(self, company_id):
        every_day = [(w, time(0, 0), time(23, 30)) for w in range(7)]
        return 30, "Indian/Antananarivo", every_day

    async def get_booked_ranges(self, company_id, start, end):
        return [(a[5], a[6]) for a in self.appointments if a[5] < end and a[6] > start]

    async def create_appointment(self, company_id, call_id, name, phone, reason, starts_at, ends_at):
        for a in self.appointments:
            if starts_at < a[6] and a[5] < ends_at:
                raise ExclusionViolationError()
        self.appointments.append((company_id, call_id, name, phone, reason, starts_at, ends_at))
        return "id"

    async def create_notification(self, company_id, call_id, kind, message):
        self.notifications.append((kind, message))


def _call():
    cfg = AgentConfig(id="a", company_id="c", name="Sara", voice_gender="female", language="fr",
                      personality="friendly", greeting="", farewell="", knowledge_base="", slug="s")
    return CallSession(room_name="r", agent_config=cfg, call_id="call-1")


class BookingServiceTest(unittest.TestCase):
    def test_book_then_refuse_same_slot(self):
        repo = FakeRepo()
        call = _call()
        service = BookingService(repo, "c", call)

        async def scenario():
            await service.load()
            day = (datetime.now(timezone.utc) + timedelta(days=2)).astimezone(service.settings.tz()).date()
            free = await service.find_free_slots(day.isoformat())
            self.assertIn("de 00:00 à 23:00", free)

            ok = await service.book(day.isoformat(), "10:00", "Rakoto", "034 00 000 00", "Consultation")
            self.assertIn("enregistré", ok)
            self.assertEqual(len(call.bookings), 1)
            self.assertEqual(repo.notifications[0][0], "appointment")

            again = await service.book(day.isoformat(), "10:00", "Rabe", "032 00 000 00", "")
            self.assertIn("vient d'être pris", again)

            free_after = await service.find_free_slots(day.isoformat())
            self.assertIn("de 00:00 à 09:30 et de 10:30 à 23:00", free_after)

            missing = await service.book(day.isoformat(), "11:00", "", "", "")
            self.assertIn("nom et le numéro", missing)

        asyncio.run(scenario())

    def test_disabled_without_repo(self):
        service = BookingService(None, "c", _call())
        self.assertFalse(service.enabled)
        self.assertIn("pas disponible", asyncio.run(service.find_free_slots("2027-01-04")))


if __name__ == "__main__":
    unittest.main()
