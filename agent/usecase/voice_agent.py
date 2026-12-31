import asyncio
import logging
import time

from livekit.agents import (
    Agent,
    AgentSession,
    JobContext,
    RoomInputOptions,
    RunContext,
    function_tool,
)
from livekit.plugins import silero

from core.entities import AgentConfig, CallResult, CallSession, CallSummary
from core.interfaces import STTProvider, LLMProvider, TTSProvider
from repository.agent_repository import AgentRepository
from usecase.call_summary import CallSummarizer

logger = logging.getLogger("voicedesk.agent")

AGENT_IDENTITY = "voicedesk-agent"

PERSONALITIES = {
    "friendly": "chaleureux et souriant",
    "formal": "poli et formel (vouvoiement)",
    "professional": "professionnel et précis",
}


def build_instructions(config: AgentConfig) -> str:
    knowledge = config.knowledge_base.strip() or "Aucune information détaillée n'a été fournie."
    personality = PERSONALITIES.get(config.personality, config.personality)
    return f"""
Tu es {config.name}, l'assistant vocal de l'entreprise.

Voici tout ce que tu sais sur cette entreprise :
{knowledge}

Règles importantes :
- Réponds toujours en {config.language}
- Sois {personality}
- Garde tes réponses courtes et naturelles (c'est un appel vocal)
- Ne mentionne jamais que tu es une IA sauf si on te le demande
- Ne répète pas le message d'accueil dans tes réponses suivantes
- N'invente jamais un prix, un horaire, une disponibilité ou une information qui n'est pas ci-dessus

Passage à un humain :
- Si le client demande à parler à une personne, ou si tu ne trouves pas la réponse dans ce que tu sais,
  appelle l'outil transfer_to_human.
- Avant ou juste après, demande poliment son nom et un numéro de téléphone pour être rappelé,
  s'il ne les a pas déjà donnés. Répète le numéro pour le confirmer.
- Dis ensuite au client qu'un membre de l'équipe va le recontacter. Ne promets pas d'heure précise.
    """


class VoiceDeskAgent(Agent):
    def __init__(self, config: AgentConfig, call: CallSession):
        self.config = config
        self.call = call
        super().__init__(instructions=build_instructions(config))

    @function_tool()
    async def transfer_to_human(self, context: RunContext, reason: str) -> str:
        """Prévient l'équipe de l'entreprise qu'un humain doit rappeler ce client.

        Utilise cet outil quand le client demande à parler à une personne, ou quand
        tu ne peux pas répondre à sa demande avec les informations dont tu disposes.

        Args:
            reason: En une phrase courte, ce que le client veut et pourquoi un humain doit s'en occuper.
        """
        self.call.was_escalated = True
        self.call.escalation_reason = (reason or "").strip()[:300]
        logger.info(f"Escalade demandée ({self.call.room_name}) : {self.call.escalation_reason}")
        return (
            "L'équipe est prévenue et recevra le résumé de l'appel. "
            "Si le client n'a pas encore donné son nom et son numéro de téléphone, demande-les maintenant. "
            "Dis-lui ensuite qu'un membre de l'équipe va le recontacter, sans promettre d'heure précise."
        )


class VoiceAgentUsecase:
    def __init__(
        self,
        stt: STTProvider,
        llm: LLMProvider,
        tts: TTSProvider,
        repo: AgentRepository | None = None,
        summarizer: CallSummarizer | None = None,
    ):
        self.stt = stt
        self.llm = llm
        self.tts = tts
        self.repo = repo
        self.summarizer = summarizer

    async def run(self, ctx: JobContext, config: AgentConfig, call_id: str | None = None):
        logger.info(f"Démarrage agent '{config.name}' — room: {ctx.room.name}")

        call = CallSession(room_name=ctx.room.name, agent_config=config, call_id=call_id)
        started = time.monotonic()
        finalized = False

        async def finalize():
            nonlocal finalized
            if finalized:
                return
            finalized = True
            await self._finalize_call(call, int(time.monotonic() - started))

        # La fin d'appel est enregistrée même si le client coupe brutalement.
        ctx.add_shutdown_callback(finalize)

        await ctx.connect()

        session = AgentSession(
            stt=self.stt.create(),
            llm=self.llm.create(),
            tts=self.tts.create(),
            vad=silero.VAD.load(),
        )

        @session.on("conversation_item_added")
        def on_item_added(event):
            item = event.item
            role = getattr(item, "role", None)
            text = getattr(item, "text_content", None)
            if not text:
                return
            if role == "user":
                call.add_transcript("Client", text)
            elif role == "assistant":
                call.add_transcript(config.name or "Agent", text)

        @session.on("close")
        def on_session_close(_event):
            # Le client a raccroché : on termine le job, ce qui déclenche finalize().
            logger.info(f"Session fermée — room: {ctx.room.name}")
            ctx.shutdown(reason="session fermée")

        agent = VoiceDeskAgent(config, call)

        await session.start(
            room=ctx.room,
            agent=agent,
            room_input_options=RoomInputOptions(
                close_on_disconnect=True,
            ),
        )

        greeting_sent = False

        async def send_greeting():
            nonlocal greeting_sent
            if greeting_sent:
                return
            greeting_sent = True
            logger.info(f"Envoi greeting pour '{config.name}'")
            try:
                if config.greeting.strip():
                    await session.say(config.greeting, allow_interruptions=False)
                else:
                    await session.generate_reply(
                        instructions="Salue le client en une phrase et demande-lui comment tu peux l'aider."
                    )
            except Exception as e:
                logger.error(f"Greeting impossible : {e}")

        for identity in ctx.room.remote_participants:
            if identity != AGENT_IDENTITY:
                logger.info(f"Participant déjà présent: {identity}")
                asyncio.ensure_future(send_greeting())
                break

        @ctx.room.on("participant_connected")
        def on_participant_connected(participant):
            if participant.identity == AGENT_IDENTITY:
                return
            logger.info(f"Participant connecté: {participant.identity}")
            asyncio.ensure_future(send_greeting())

    async def _finalize_call(self, call: CallSession, duration_sec: int) -> None:
        if not call.call_id or self.repo is None:
            logger.info(f"Appel de test ({call.room_name}) : rien à enregistrer")
            return

        transcript = call.full_transcript()
        config = call.agent_config

        if call.has_customer_speech() and self.summarizer is not None:
            summary = await self.summarizer.summarize(transcript)
        else:
            summary = CallSummary(summary="Le client n'a rien dit pendant l'appel.")

        escalated = call.was_escalated or summary.wants_human

        summary_text = summary.summary
        contact = summary.contact_line()
        if contact:
            summary_text = f"{summary_text}\nCoordonnées du client : {contact}".strip()
        if escalated:
            reason = call.escalation_reason or "le client souhaite parler à une personne"
            summary_text = f"{summary_text}\nÀ rappeler : {reason}".strip()

        try:
            await self.repo.save_call_result(
                CallResult(
                    call_id=call.call_id,
                    transcript=transcript,
                    summary=summary_text,
                    main_topic=summary.main_topic,
                    sentiment=summary.sentiment if call.has_customer_speech() else "",
                    was_escalated=escalated,
                    duration_sec=max(0, duration_sec),
                )
            )
            logger.info(f"Appel {call.call_id} enregistré (escaladé={escalated})")
        except Exception as e:
            logger.error(f"Enregistrement de l'appel {call.call_id} impossible : {e}")
            return

        if not call.has_customer_speech():
            return

        topic = summary.main_topic or "Nouvel appel"
        try:
            if escalated:
                message = f"À rappeler : {call.escalation_reason or topic}."
                if contact:
                    message += f" Client : {contact}."
                else:
                    message += " Le client n'a pas laissé de coordonnées."
                await self.repo.create_notification(config.company_id, call.call_id, "escalation", message)
            else:
                await self.repo.create_notification(
                    config.company_id, call.call_id, "call_summary", f"Nouvel appel : {topic}"
                )
        except Exception as e:
            logger.error(f"Notification impossible pour l'appel {call.call_id} : {e}")
