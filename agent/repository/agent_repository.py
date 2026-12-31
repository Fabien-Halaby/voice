import logging

import asyncpg

from core.entities import AgentConfig, CallResult
from infrastructure.config import Config

logger = logging.getLogger("voicedesk.repository")


def _row_to_agent(row) -> AgentConfig:
    # asyncpg renvoie des objets UUID : on les convertit en texte.
    return AgentConfig(
        id=str(row["id"]),
        company_id=str(row["company_id"]),
        name=row["name"] or "Assistant",
        voice_gender=row["voice_gender"] or "female",
        language=row["language"] or "fr",
        personality=row["personality"] or "friendly",
        greeting=row["greeting"] or "",
        farewell=row["farewell"] or "",
        knowledge_base=row["knowledge_base"] or "",
        slug=row["slug"] or "",
    )


class AgentRepository:
    def __init__(self, config: Config):
        self.config = config
        self._pool = None

    async def connect(self):
        if self._pool is not None:
            return
        self._pool = await asyncpg.create_pool(
            host=self.config.db_host,
            port=self.config.db_port,
            user=self.config.db_user,
            password=self.config.db_password,
            database=self.config.db_name,
            min_size=1,
            max_size=3,
        )

    async def close(self):
        if self._pool:
            await self._pool.close()
            self._pool = None

    async def find_by_id(self, agent_id: str) -> AgentConfig | None:
        query = """
            SELECT id, company_id, name, voice_gender, language,
                   personality, greeting, COALESCE(farewell, '') AS farewell,
                   knowledge_base, slug
            FROM agents
            WHERE id = $1 AND is_active = true
        """
        async with self._pool.acquire() as conn:
            row = await conn.fetchrow(query, agent_id)
            return _row_to_agent(row) if row else None

    async def find_by_room(self, room_name: str) -> AgentConfig | None:
        query = """
            SELECT a.id, a.company_id, a.name, a.voice_gender, a.language,
                a.personality, a.greeting, COALESCE(a.farewell, '') AS farewell,
                a.knowledge_base, a.slug
            FROM agents a
            INNER JOIN calls c ON c.agent_id = a.id
            WHERE c.livekit_room = $1
        """
        async with self._pool.acquire() as conn:
            row = await conn.fetchrow(query, room_name)
            return _row_to_agent(row) if row else None

    async def find_call_by_room(self, room_name: str) -> tuple[str, str] | None:
        """Renvoie (id de l'appel, canal « voice » ou « chat »)."""
        query = "SELECT id, channel FROM calls WHERE livekit_room = $1 LIMIT 1"
        async with self._pool.acquire() as conn:
            row = await conn.fetchrow(query, room_name)
            if not row:
                return None
            return str(row["id"]), row["channel"] or "voice"

    async def save_call_result(self, result: CallResult) -> None:
        """Enregistre la transcription, le résumé et l'escalade d'un appel.

        Si l'application mobile a déjà clôturé l'appel, on garde sa date de fin
        et sa durée. Sinon on les calcule à partir de la durée mesurée ici.
        """
        query = """
            UPDATE calls SET
                transcript    = COALESCE(NULLIF($2, ''), transcript),
                summary       = COALESCE(NULLIF($3, ''), summary),
                main_topic    = COALESCE(NULLIF($4, ''), main_topic),
                sentiment     = COALESCE(NULLIF($5, ''), sentiment),
                was_escalated = COALESCE(was_escalated, false) OR $6,
                duration_sec  = COALESCE(duration_sec, $7::int),
                ended_at      = COALESCE(ended_at, started_at + make_interval(secs => $7::int))
            WHERE id = $1
        """
        async with self._pool.acquire() as conn:
            await conn.execute(
                query,
                result.call_id,
                result.transcript,
                result.summary,
                result.main_topic,
                result.sentiment,
                result.was_escalated,
                int(result.duration_sec),
            )

    async def create_notification(
        self, company_id: str, call_id: str, kind: str, message: str
    ) -> None:
        query = """
            INSERT INTO notifications (company_id, call_id, type, message)
            VALUES ($1, $2, $3, $4)
        """
        async with self._pool.acquire() as conn:
            await conn.execute(query, company_id, call_id, kind, message)

    # ── Agenda ───────────────────────────────────────────────
    async def get_booking_settings(self, company_id: str):
        """Renvoie (slot_minutes, timezone, [(weekday, open_time, close_time)])."""
        async with self._pool.acquire() as conn:
            company = await conn.fetchrow(
                "SELECT slot_minutes, timezone FROM companies WHERE id = $1", company_id
            )
            if not company:
                return None
            rows = await conn.fetch(
                "SELECT weekday, open_time, close_time FROM business_hours WHERE company_id = $1",
                company_id,
            )
        return (
            company["slot_minutes"],
            company["timezone"],
            [(r["weekday"], r["open_time"], r["close_time"]) for r in rows],
        )

    async def get_booked_ranges(self, company_id: str, start, end):
        """Rendez-vous actifs qui chevauchent [start, end)."""
        async with self._pool.acquire() as conn:
            rows = await conn.fetch(
                """
                SELECT starts_at, ends_at FROM appointments
                WHERE company_id = $1 AND status = 'booked'
                  AND starts_at < $3 AND ends_at > $2
                """,
                company_id, start, end,
            )
        return [(r["starts_at"], r["ends_at"]) for r in rows]

    async def create_appointment(
        self, company_id: str, call_id: str | None, customer_name: str,
        customer_phone: str, reason: str, starts_at, ends_at,
    ) -> str:
        """Crée le rendez-vous. Lève asyncpg.exceptions.ExclusionViolationError
        si le créneau vient d'être pris."""
        async with self._pool.acquire() as conn:
            row = await conn.fetchrow(
                """
                INSERT INTO appointments
                    (company_id, call_id, customer_name, customer_phone, reason, starts_at, ends_at)
                VALUES ($1, $2, $3, $4, NULLIF($5, ''), $6, $7)
                RETURNING id
                """,
                company_id, call_id, customer_name, customer_phone, reason, starts_at, ends_at,
            )
        return str(row["id"])
