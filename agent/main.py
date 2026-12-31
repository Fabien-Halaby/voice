import logging

from livekit.agents import JobContext, WorkerOptions, cli, WorkerType

from core.entities import AgentConfig
from infrastructure.config import Config
from infrastructure.factory import ProviderFactory
from repository.agent_repository import AgentRepository
from usecase.call_summary import CallSummarizer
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
    repo=agent_repo,
    summarizer=CallSummarizer(api_key=config.groq_api_key, model=config.groq_summary_model),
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

    agent_config = None
    call_id = None
    channel = "voice"
    try:
        await agent_repo.connect()
        agent_config = await agent_repo.find_by_room(room_name)
        if agent_config:
            found = await agent_repo.find_call_by_room(room_name)
            if found:
                call_id, channel = found
    except Exception as e:
        # Sans base de données, l'appel marche quand même (sans historique).
        logger.error(f"Base de données injoignable : {e}")

    # Si pas trouvé → agent par défaut (playground/tests)
    if not agent_config:
        logger.warning(f"Room '{room_name}' non trouvée en DB → agent par défaut")
        agent_config = DEFAULT_AGENT
        call_id = None
        channel = "chat" if room_name.startswith("chat-") else "voice"

    await voice_usecase.run(ctx, agent_config, call_id=call_id, channel=channel)


if __name__ == "__main__":
    cli.run_app(
        WorkerOptions(
            entrypoint_fnc=entrypoint,
            worker_type=WorkerType.ROOM,
        )
    )
