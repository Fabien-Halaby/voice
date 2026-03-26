# import asyncio
# import logging
# from livekit.agents import Agent, AgentSession, JobContext, RoomInputOptions
# from livekit.plugins import silero

# from core.entities import AgentConfig
# from core.interfaces import STTProvider, LLMProvider, TTSProvider

# logger = logging.getLogger("voicedesk.agent")

# class VoiceDeskAgent(Agent):
#     def __init__(self, config: AgentConfig):
#         self.config = config
#         instructions = f"""
# Tu es {config.name}, l'assistant vocal de l'entreprise.

# Voici tout ce que tu sais sur cette entreprise :
# {config.knowledge_base}

# Règles importantes :
# - Réponds toujours en {config.language}
# - Sois {config.personality}
# - Garde tes réponses courtes et naturelles (c'est un appel vocal)
# - Si tu ne sais pas répondre, dis-le poliment
# - Ne mentionne jamais que tu es une IA sauf si on te le demande
# - Ne répète pas le message d'accueil dans tes réponses suivantes
#         """
#         super().__init__(instructions=instructions)


# class VoiceAgentUsecase:
#     def __init__(self, stt: STTProvider, llm: LLMProvider, tts: TTSProvider):
#         self.stt = stt
#         self.llm = llm
#         self.tts = tts

#     async def run(self, ctx: JobContext, config: AgentConfig):
#         logger.info(f"Démarrage agent '{config.name}' — room: {ctx.room.name}")

#         await ctx.connect()

#         session = AgentSession(
#             stt=self.stt.create(),
#             llm=self.llm.create(),
#             tts=self.tts.create(),
#             vad=silero.VAD.load(),
#         )

#         agent = VoiceDeskAgent(config)

#         await session.start(
#             room=ctx.room,
#             agent=agent,
#             room_input_options=RoomInputOptions(),
#         )

#         greeting_sent = False

#         @ctx.room.on("participant_connected")
#         def on_participant_connected(participant):
#             nonlocal greeting_sent
#             if participant.identity == "voicedesk-agent":
#                 return
#             if greeting_sent:
#                 return
#             greeting_sent = True
#             logger.info(f"Participant '{participant.identity}' connecté — greeting pour '{config.name}'")
#             asyncio.ensure_future(
#                 session.say(config.greeting, allow_interruptions=False)
#             )

import asyncio
import logging
from livekit.agents import Agent, AgentSession, JobContext, RoomInputOptions
from livekit.plugins import silero

from core.entities import AgentConfig
from core.interfaces import STTProvider, LLMProvider, TTSProvider

logger = logging.getLogger("voicedesk.agent")


class VoiceDeskAgent(Agent):
    def __init__(self, config: AgentConfig):
        self.config = config
        instructions = f"""
Tu es {config.name}, l'assistant vocal de l'entreprise.

Voici tout ce que tu sais sur cette entreprise :
{config.knowledge_base}

Règles importantes :
- Réponds toujours en {config.language}
- Sois {config.personality}
- Garde tes réponses courtes et naturelles (c'est un appel vocal)
- Si tu ne sais pas répondre, dis-le poliment
- Ne mentionne jamais que tu es une IA sauf si on te le demande
- Ne répète pas le message d'accueil dans tes réponses suivantes
        """
        super().__init__(instructions=instructions)


class VoiceAgentUsecase:
    def __init__(self, stt: STTProvider, llm: LLMProvider, tts: TTSProvider):
        self.stt = stt
        self.llm = llm
        self.tts = tts

    async def run(self, ctx: JobContext, config: AgentConfig):
        logger.info(f"Démarrage agent '{config.name}' — room: {ctx.room.name}")

        await ctx.connect()

        session = AgentSession(
            stt=self.stt.create(),
            llm=self.llm.create(),
            tts=self.tts.create(),
            vad=silero.VAD.load(),
        )

        agent = VoiceDeskAgent(config)

        await session.start(
            room=ctx.room,
            agent=agent,
            room_input_options=RoomInputOptions(),
        )

        greeting_sent = False

        async def send_greeting():
            nonlocal greeting_sent
            if greeting_sent:
                return
            greeting_sent = True
            logger.info(f"Envoi greeting pour '{config.name}'")
            await session.say(config.greeting, allow_interruptions=False)

        for identity, participant in ctx.room.remote_participants.items():
            if identity != "voicedesk-agent":
                logger.info(f"Participant déjà présent: {identity}")
                asyncio.ensure_future(send_greeting())
                break

        @ctx.room.on("participant_connected")
        def on_participant_connected(participant):
            if participant.identity == "voicedesk-agent":
                return
            logger.info(f"Participant connecté: {participant.identity}")
            asyncio.ensure_future(send_greeting())