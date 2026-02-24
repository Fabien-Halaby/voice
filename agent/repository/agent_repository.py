import asyncpg
from core.entities import AgentConfig
from infrastructure.config import Config

class AgentRepository:
    def __init__(self, config: Config):
        self.config = config
        self._pool = None

    async def connect(self):
        self._pool = await asyncpg.create_pool(
            host=self.config.db_host,
            port=self.config.db_port,
            user=self.config.db_user,
            password=self.config.db_password,
            database=self.config.db_name,
        )

    async def close(self):
        if self._pool:
            await self._pool.close()

    async def find_by_id(self, agent_id: str) -> AgentConfig | None:
        query = """
            SELECT id, company_id, name, voice_gender, language,
                   personality, greeting, COALESCE(farewell, ''),
                   knowledge_base, slug
            FROM agents
            WHERE id = $1 AND is_active = true
        """
        async with self._pool.acquire() as conn:
            row = await conn.fetchrow(query, agent_id)
            if not row:
                return None
            return AgentConfig(
                id=row["id"],
                company_id=row["company_id"],
                name=row["name"],
                voice_gender=row["voice_gender"],
                language=row["language"],
                personality=row["personality"],
                greeting=row["greeting"],
                farewell=row["farewell"],
                knowledge_base=row["knowledge_base"],
                slug=row["slug"],
            )

    async def find_by_room(self, room_name: str) -> AgentConfig | None:
        """Récupère l'agent lié à un appel via la room LiveKit"""
        query = """
            SELECT a.id, a.company_id, a.name, a.voice_gender, a.language,
                   a.personality, a.greeting, COALESCE(a.farewell, ''),
                   a.knowledge_base, a.slug
            FROM agents a
            INNER JOIN calls c ON c.agent_id = a.id
            WHERE c.livekit_room = $1
        """
        async with self._pool.acquire() as conn:
            row = await conn.fetchrow(query, room_name)
            if not row:
                return None
            return AgentConfig(
                id=row["id"],
                company_id=row["company_id"],
                name=row["name"],
                voice_gender=row["voice_gender"],
                language=row["language"],
                personality=row["personality"],
                greeting=row["greeting"],
                farewell=row["farewell"],
                knowledge_base=row["knowledge_base"],
                slug=row["slug"],
            )