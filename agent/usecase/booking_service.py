"""Prise de rendez-vous pendant l'appel : lien entre l'agent, la base et booking.py."""
import logging
from datetime import datetime, timedelta, timezone
from typing import TYPE_CHECKING

from core.entities import CallSession
if TYPE_CHECKING:  # évite d'importer asyncpg dans les tests
    from repository.agent_repository import AgentRepository
from usecase.booking import (
    JOURS, BookingSettings, check_requested_slot, day_slots, format_day,
    format_slot, free_slots, parse_date, parse_time, summarize_slots,
)

logger = logging.getLogger("voicedesk.booking")


class BookingService:
    def __init__(self, repo: "AgentRepository | None", company_id: str, call: CallSession):
        self.repo = repo
        self.company_id = company_id
        self.call = call
        self.settings = BookingSettings()

    async def load(self) -> None:
        if self.repo is None or self.company_id in ("", "default"):
            return
        try:
            data = await self.repo.get_booking_settings(self.company_id)
        except Exception as e:
            logger.error(f"Horaires illisibles : {e}")
            return
        if not data:
            return
        slot_minutes, tz, hours = data
        self.settings = BookingSettings(
            slot_minutes=slot_minutes or 30,
            timezone=tz or self.settings.timezone,
            hours={int(w): (o, c) for w, o, c in hours},
        )

    @property
    def enabled(self) -> bool:
        return self.settings.enabled and self.repo is not None

    def today_text(self) -> str:
        now = datetime.now(self.settings.tz())
        return f"{format_day(now.date())} {now.year} (date {now.date().isoformat()}), il est {format_slot(now)}"

    def opening_hours_text(self) -> str:
        order = [1, 2, 3, 4, 5, 6, 0]
        parts = []
        for w in order:
            if w in self.settings.hours:
                o, c = self.settings.hours[w]
                parts.append(f"{JOURS[w]} {o.strftime('%H:%M')}-{c.strftime('%H:%M')}")
        return ", ".join(parts)

    async def find_free_slots(self, day_text: str) -> str:
        if not self.enabled:
            return "La prise de rendez-vous n'est pas disponible pour cette entreprise."
        day = parse_date(day_text)
        if day is None:
            return "Date illisible. Donne la date au format AAAA-MM-JJ."
        tz = self.settings.tz()
        now = datetime.now(timezone.utc)
        start = datetime.combine(day, datetime.min.time(), tzinfo=tz)
        try:
            booked = await self.repo.get_booked_ranges(self.company_id, start, start + timedelta(days=1))
        except Exception as e:
            logger.error(f"Lecture des rendez-vous impossible : {e}")
            return "Le calendrier est momentanément indisponible. Propose au client d'être rappelé."
        slots = free_slots(self.settings, day, booked, now)
        if not slots:
            if not day_slots(self.settings, day):
                return f"L'entreprise est fermée le {format_day(day)}. Propose un autre jour."
            if day < datetime.now(tz).date():
                return "Cette date est déjà passée."
            return f"Plus aucun créneau libre le {format_day(day)}. Propose un autre jour."
        return (
            f"Créneaux libres le {format_day(day)}, un départ toutes les "
            f"{self.settings.slot_minutes} minutes : {summarize_slots(slots, self.settings.slot_minutes)}."
        )

    async def book(self, day_text: str, hour_text: str, name: str, phone: str, reason: str) -> str:
        if not self.enabled:
            return "La prise de rendez-vous n'est pas disponible pour cette entreprise."
        name = (name or "").strip()[:120]
        phone = (phone or "").strip()[:40]
        reason = (reason or "").strip()[:300]
        if not name or not phone:
            return "Il faut le nom et le numéro de téléphone du client avant de réserver. Demande-les."
        day, at = parse_date(day_text), parse_time(hour_text)
        if day is None or at is None:
            return "Date ou heure illisible. Date au format AAAA-MM-JJ, heure au format HH:MM."

        now = datetime.now(timezone.utc)
        slot, problem = check_requested_slot(self.settings, day, at, now)
        if slot is None:
            return problem + " Propose un autre créneau."
        end = slot + timedelta(minutes=self.settings.slot_minutes)

        try:
            await self.repo.create_appointment(
                self.company_id, self.call.call_id, name, phone, reason,
                slot.astimezone(timezone.utc), end.astimezone(timezone.utc),
            )
        except Exception as e:
            # asyncpg.exceptions.ExclusionViolationError : la base refuse un chevauchement.
            if type(e).__name__ == "ExclusionViolationError":
                return "Ce créneau vient d'être pris. Cherche d'autres créneaux libres et propose-les."
            logger.error(f"Réservation impossible : {e}")
            return "La réservation n'a pas pu être enregistrée. Propose au client d'être rappelé."

        when = f"{format_day(day)} à {format_slot(slot)}"
        self.call.bookings.append(f"{when}, au nom de {name} ({phone})")
        logger.info(f"Rendez-vous réservé ({self.call.room_name}) : {when}")

        if self.call.call_id:
            try:
                await self.repo.create_notification(
                    self.company_id, self.call.call_id, "appointment",
                    f"Nouveau rendez-vous : {name}, {when} ({phone}).",
                )
            except Exception as e:
                logger.error(f"Notification de rendez-vous impossible : {e}")

        return f"Rendez-vous enregistré pour le {when}. Confirme-le au client."
