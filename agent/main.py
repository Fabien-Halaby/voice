import logging
import asyncio

from livekit.agents import JobContext, WorkerOptions, cli

from infrastructure.config import Config
from infrastructure.factory import ProviderFactory
from repository.agent_repository import AgentRepository
from usecase.voice_agent import VoiceAgentUsecase

from livekit.agents import JobContext, WorkerOptions, cli, WorkerType

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("voicedesk")

#! Chargement global
config = Config.load()
factory = ProviderFactory(config)
agent_repo = AgentRepository(config)

#! Usecase avec providers
voice_usecase = VoiceAgentUsecase(
    stt=factory.create_stt(),
    llm=factory.create_llm(),
    tts=factory.create_tts(),
)

async def entrypoint(ctx: JobContext):
    """Point d'entrée pour chaque appel LiveKit"""
    room_name = ctx.room.name
    logger.info(f"Nouvelle room: {room_name}")

    #! Connexion DB si pas encore connecté
    if agent_repo._pool is None:
        await agent_repo.connect()

    #! Récupérer la config de l'agent depuis la DB
    agent_config = await agent_repo.find_by_room(room_name)

    if not agent_config:
        logger.error(f"Aucun agent trouvé pour la room: {room_name}")
        return

    await voice_usecase.run(ctx, agent_config)


if __name__ == "__main__":
    cli.run_app(
        WorkerOptions(
            entrypoint_fnc=entrypoint,
            worker_type=WorkerType.ROOM,
        )
    )