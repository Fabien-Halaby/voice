import logging
import asyncio

from livekit.agents import JobContext, WorkerOptions, cli, WorkerType

from core.entities import AgentConfig
from infrastructure.config import Config
from infrastructure.factory import ProviderFactory
from repository.agent_repository import AgentRepository
from usecase.voice_agent import VoiceAgentUsecase

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("voicedesk")

config = Config.load()
factory = ProviderFactory(config)
agent_repo = AgentRepository(config)

voice_usecase = VoiceAgentUsecase(
    stt=factory.create_stt(),
    llm=factory.create_llm(),
    tts=factory.create_tts(),
)

# Agent par défaut pour les tests (playground, dev)
DEFAULT_AGENT = AgentConfig(
    id="default",
    company_id="default",
    name="Sara",
    voice_gender="female",
    language="fr",
    personality="friendly",
    greeting="Bonjour ! Je suis Sara, votre assistante vocale. Comment puis-je vous aider ?",
    farewell="Au revoir et bonne journée !",
    knowledge_base="Je suis un agent vocal IA de démonstration VoiceDesk.",
    slug="default",
)

async def entrypoint(ctx: JobContext):
    room_name = ctx.room.name
    logger.info(f"Nouvelle room: {room_name}")

    # Connexion DB
    if agent_repo._pool is None:
        await agent_repo.connect()

    # Chercher l'agent en DB
    agent_config = await agent_repo.find_by_room(room_name)

    # Si pas trouvé → agent par défaut (playground/tests)
    if not agent_config:
        logger.warning(f"Room '{room_name}' non trouvée en DB → agent par défaut")
        agent_config = DEFAULT_AGENT

    await voice_usecase.run(ctx, agent_config)


if __name__ == "__main__":
    cli.run_app(
        WorkerOptions(
            entrypoint_fnc=entrypoint,
            worker_type=WorkerType.ROOM,
        )
    )