"""Calcul des créneaux libres et validation d'une réservation.

Code pur (sans base ni réseau) pour pouvoir le tester facilement.
Convention des jours : 0 = dimanche … 6 = samedi (comme PostgreSQL et JS).
"""
import re
from dataclasses import dataclass, field
from datetime import date, datetime, time, timedelta
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

DEFAULT_TZ = "Indian/Antananarivo"
JOURS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"]
MOIS = [
    "janvier", "février", "mars", "avril", "mai", "juin",
    "juillet", "août", "septembre", "octobre", "novembre", "décembre",
]
MAX_DAYS_AHEAD = 90


@dataclass
class BookingSettings:
    slot_minutes: int = 30
    timezone: str = DEFAULT_TZ
    # weekday -> (ouverture, fermeture)
    hours: dict[int, tuple[time, time]] = field(default_factory=dict)

    @property
    def enabled(self) -> bool:
        return bool(self.hours)

    def tz(self) -> ZoneInfo:
        try:
            return ZoneInfo(self.timezone or DEFAULT_TZ)
        except (ZoneInfoNotFoundError, ValueError):
            return ZoneInfo("UTC")


def pg_weekday(d: date) -> int:
    """Jour au format PostgreSQL : 0 = dimanche."""
    return (d.weekday() + 1) % 7


def format_day(d: date) -> str:
    return f"{JOURS[pg_weekday(d)]} {d.day} {MOIS[d.month - 1]}"


def format_slot(dt: datetime) -> str:
    return dt.strftime("%H:%M")


def parse_date(value: str) -> date | None:
    try:
        return date.fromisoformat((value or "").strip()[:10])
    except ValueError:
        return None


_TIME_RE = re.compile(r"^\s*(\d{1,2})\s*(?:[:hH]\s*(\d{2})?)?\s*$")


def parse_time(value: str) -> time | None:
    """Accepte "09:30", "9:30", "9h30", "14h" ou "14"."""
    match = _TIME_RE.match(value or "")
    if not match:
        return None
    hour, minute = int(match.group(1)), int(match.group(2) or 0)
    if hour > 23 or minute > 59:
        return None
    return time(hour, minute)


def day_slots(settings: BookingSettings, day: date) -> list[datetime]:
    """Tous les créneaux d'un jour, en heure locale de l'entreprise."""
    hours = settings.hours.get(pg_weekday(day))
    if not hours:
        return []
    tz = settings.tz()
    open_t, close_t = hours
    start = datetime.combine(day, open_t, tzinfo=tz)
    end = datetime.combine(day, close_t, tzinfo=tz)
    step = timedelta(minutes=settings.slot_minutes)
    slots = []
    cur = start
    while cur + step <= end:
        slots.append(cur)
        cur += step
    return slots


def free_slots(
    settings: BookingSettings,
    day: date,
    booked: list[tuple[datetime, datetime]],
    now: datetime,
) -> list[datetime]:
    """Créneaux libres d'un jour : ni passés, ni en conflit avec un rendez-vous."""
    step = timedelta(minutes=settings.slot_minutes)
    result = []
    for slot in day_slots(settings, day):
        if slot <= now:
            continue
        end = slot + step
        if any(slot < b_end and b_start < end for b_start, b_end in booked):
            continue
        result.append(slot)
    return result


def check_requested_slot(settings: BookingSettings, day: date, at: time, now: datetime) -> tuple[datetime | None, str]:
    """Renvoie (début du créneau, "") si l'heure demandée est un créneau valide,
    sinon (None, raison lisible par l'agent)."""
    if not settings.enabled:
        return None, "L'entreprise n'a pas encore configuré ses horaires de rendez-vous."
    local_now = now.astimezone(settings.tz())
    if day < local_now.date():
        return None, "Cette date est déjà passée."
    if day > local_now.date() + timedelta(days=MAX_DAYS_AHEAD):
        return None, f"On ne peut pas réserver plus de {MAX_DAYS_AHEAD} jours à l'avance."
    slots = day_slots(settings, day)
    if not slots:
        return None, f"L'entreprise est fermée le {format_day(day)}."
    wanted = datetime.combine(day, at, tzinfo=settings.tz())
    if wanted not in slots:
        return None, (
            f"{format_slot(wanted)} n'est pas un créneau possible le {format_day(day)}. "
            f"Les créneaux commencent toutes les {settings.slot_minutes} minutes, "
            f"de {format_slot(slots[0])} à {format_slot(slots[-1])}."
        )
    if wanted <= now:
        return None, "Ce créneau est déjà passé."
    return wanted, ""


def summarize_slots(slots: list[datetime], slot_minutes: int = 30) -> str:
    """Créneaux libres en plages, lisibles à voix haute et sans en oublier :
    « 08:00, 08:30, 09:00, 10:30 » devient « de 08:00 à 09:00, et 10:30 »
    (une plage donne l'heure de début du premier et du dernier créneau)."""
    if not slots:
        return ""
    step = timedelta(minutes=slot_minutes)
    groups: list[list[datetime]] = [[slots[0]]]
    for s in slots[1:]:
        if s - groups[-1][-1] == step:
            groups[-1].append(s)
        else:
            groups.append([s])
    parts = [
        format_slot(g[0]) if len(g) == 1 else f"de {format_slot(g[0])} à {format_slot(g[-1])}"
        for g in groups
    ]
    if len(parts) == 1:
        return parts[0]
    return ", ".join(parts[:-1]) + " et " + parts[-1]
