import os
import logging
from dotenv import load_dotenv
load_dotenv()

from livekit import agents
from livekit.agents import AgentSession, Agent, RoomInputOptions
from livekit.plugins import deepgram, groq, elevenlabs, silero

logger = logging.getLogger("voicedesk-agent")

DEFAULT_CONFIG = {
    "name": "Sara",
    "company_name": "VoiceDesk Demo",
    "language": "fr",
    "personality": "amical et professionnel",
    "greeting": "Bonjour ! Je suis Sara, comment puis-je vous aider aujourd'hui ?",
    "knowledge_base": """
    Nous sommes VoiceDesk, une plateforme d'agent vocal IA.
    Nos horaires : 24h/24, 7j/7 (c'est une IA !).
    Pour toute question technique, contactez support@voicedesk.app.
    """
}

class VoiceDeskAgent(Agent):
    def __init__(self, config: dict):
        self.config = config
        instructions = f"""
        Tu es {config['name']}, l'assistant vocal de {config['company_name']}.
        
        Informations sur l'entreprise :
        {config['knowledge_base']}
        
        Instructions :
        - Réponds toujours en français
        - Sois {config['personality']}
        - Garde tes réponses courtes et naturelles (appel vocal)
        - Si tu ne sais pas, dis-le poliment
        - Ne mentionne jamais que tu es une IA sauf si on te le demande
        """
        super().__init__(instructions=instructions)

async def entrypoint(ctx: agents.JobContext):
    await ctx.connect()
    logger.info(f"Agent connecté à la room: {ctx.room.name}")

    config = DEFAULT_CONFIG

    session = AgentSession(
        stt=deepgram.STT(model="nova-2", language="fr"),
        llm=groq.LLM(model="llama-3.3-70b-versatile"),
        tts=elevenlabs.TTS(
            voice_id="21m00Tcm4TlvDq8ikWAM",
            model="eleven_multilingual_v2"
        ),
        vad=silero.VAD.load(),
    )

    agent = VoiceDeskAgent(config)

    await session.start(
        room=ctx.room,
        agent=agent,
        room_input_options=RoomInputOptions(),
    )

    await session.say(config["greeting"])
    logger.info("Agent démarré et prêt")
