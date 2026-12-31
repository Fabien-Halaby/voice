import unittest
from datetime import date, datetime, time, timedelta
from zoneinfo import ZoneInfo

from usecase.booking import (
    BookingSettings, check_requested_slot, day_slots, format_day,
    free_slots, parse_date, parse_time, pg_weekday, summarize_slots,
)

TZ = ZoneInfo("Indian/Antananarivo")
MONDAY = date(2027, 1, 4)  # un lundi


def settings():
    return BookingSettings(
        slot_minutes=30,
        timezone="Indian/Antananarivo",
        hours={1: (time(8, 0), time(10, 0))},  # lundi 8h-10h
    )


class BookingTest(unittest.TestCase):
    def test_weekday_convention(self):
        self.assertEqual(pg_weekday(MONDAY), 1)
        self.assertEqual(pg_weekday(date(2027, 1, 3)), 0)  # dimanche
        self.assertEqual(format_day(MONDAY), "lundi 4 janvier")

    def test_day_slots(self):
        slots = day_slots(settings(), MONDAY)
        self.assertEqual([s.strftime("%H:%M") for s in slots], ["08:00", "08:30", "09:00", "09:30"])
        self.assertEqual(day_slots(settings(), MONDAY + timedelta(days=1)), [])

    def test_free_slots_skip_booked_and_past(self):
        now = datetime(2027, 1, 4, 8, 10, tzinfo=TZ)
        booked = [(datetime(2027, 1, 4, 9, 0, tzinfo=TZ), datetime(2027, 1, 4, 9, 30, tzinfo=TZ))]
        free = free_slots(settings(), MONDAY, booked, now)
        self.assertEqual([s.strftime("%H:%M") for s in free], ["08:30", "09:30"])

    def test_free_slots_overlap_with_other_length(self):
        now = datetime(2027, 1, 1, tzinfo=TZ)
        booked = [(datetime(2027, 1, 4, 8, 45, tzinfo=TZ), datetime(2027, 1, 4, 9, 15, tzinfo=TZ))]
        free = free_slots(settings(), MONDAY, booked, now)
        self.assertEqual([s.strftime("%H:%M") for s in free], ["08:00", "09:30"])

    def test_check_requested_slot(self):
        now = datetime(2027, 1, 1, 12, 0, tzinfo=TZ)
        slot, reason = check_requested_slot(settings(), MONDAY, time(9, 0), now)
        self.assertEqual(slot, datetime(2027, 1, 4, 9, 0, tzinfo=TZ))
        self.assertEqual(reason, "")

        self.assertIsNone(check_requested_slot(settings(), MONDAY, time(9, 15), now)[0])
        self.assertIsNone(check_requested_slot(settings(), MONDAY, time(9, 30), datetime(2027, 1, 4, 9, 40, tzinfo=TZ))[0])
        self.assertIn("fermée", check_requested_slot(settings(), MONDAY + timedelta(days=1), time(9, 0), now)[1])
        self.assertIn("configuré", check_requested_slot(BookingSettings(), MONDAY, time(9, 0), now)[1])
        self.assertIn("passée", check_requested_slot(settings(), date(2026, 12, 28), time(9, 0), now)[1])

    def test_parsing(self):
        self.assertEqual(parse_date("2027-01-04"), MONDAY)
        self.assertIsNone(parse_date("demain"))
        self.assertEqual(parse_time("09:30"), time(9, 30))
        self.assertEqual(parse_time("9h30"), time(9, 30))
        self.assertEqual(parse_time("14h"), time(14, 0))
        self.assertIsNone(parse_time("midi"))

    def test_summarize(self):
        base = datetime(2027, 1, 4, 8, 0, tzinfo=TZ)
        slots = [base + timedelta(minutes=30 * i) for i in (0, 1, 2, 5, 8, 9)]
        self.assertEqual(summarize_slots(slots, 30), "de 08:00 à 09:00, 10:30 et de 12:00 à 12:30")
        self.assertEqual(summarize_slots([base], 30), "08:00")
        self.assertEqual(summarize_slots([], 30), "")


if __name__ == "__main__":
    unittest.main()
