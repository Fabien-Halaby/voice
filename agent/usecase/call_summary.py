"""Résumé de fin d'appel avec Groq (déjà utilisé pour la conversation).

On appelle directement l'API compatible OpenAI de Groq avec aiohttp, qui est
déjà installé avec livekit-agents : aucune nouvelle dépendance, aucun nouveau
service, et la même clé GROQ_API_KEY que pour la conversation.
"""
import json
import logging
import re

from core.entities import CallSummary

logger = logging.getLogger("voicedesk.summary")

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
VALID_SENTIMENTS = {"positive", "neutral", "negative"}
MAX_TRANSCRIPT_CHARS = 12000

SYSTEM_PROMPT = """Tu analyses la transcription d'un appel entre un client et l'assistant vocal d'une entreprise.
Réponds uniquement avec un objet JSON, sans texte autour, avec exactement ces clés :
- "resume" : 1 à 3 phrases en français pour le patron de l'entreprise. Dis ce que le client voulait, ce qui a été répondu, et ce qu'il reste à faire.
- "sujet" : le sujet principal en 2 à 6 mots (exemple : "Demande de devis").
- "sentiment" : "positive", "neutral" ou "negative", selon l'humeur du client.
- "nom_client" : le nom donné par le client, sinon "".
- "telephone" : le numéro de téléphone donné par le client, sinon "".
- "email" : l'adresse e-mail donnée par le client, sinon "".
- "demande_humain" : true si le client a demandé à parler à une personne, ou si l'assistant n'a pas su répondre à sa demande, sinon false.
N'invente rien : si une information n'est pas dans la transcription, laisse la valeur vide."""


def _clean(value, max_len: int) -> str:
    if not isinstance(value, str):
        return ""
    return re.sub(r"\s+", " ", value).strip()[:max_len]


def parse_summary(raw: str) -> CallSummary:
    """Transforme la réponse JSON du modèle en CallSummary (tolérant aux erreurs)."""
    try:
        data = json.loads(raw)
    except (TypeError, json.JSONDecodeError):
        match = re.search(r"\{.*\}", raw or "", re.DOTALL)
        if not match:
            return CallSummary()
        try:
            data = json.loads(match.group(0))
        except json.JSONDecodeError:
            return CallSummary()
    if not isinstance(data, dict):
        return CallSummary()

    sentiment = _clean(data.get("sentiment"), 20).lower()
    if sentiment not in VALID_SENTIMENTS:
        sentiment = "neutral"

    wants_human = data.get("demande_humain")
    if isinstance(wants_human, str):
        wants_human = wants_human.strip().lower() in {"true", "oui", "yes", "1"}

    return CallSummary(
        summary=_clean(data.get("resume"), 1000),
        main_topic=_clean(data.get("sujet"), 80),
        sentiment=sentiment,
        customer_name=_clean(data.get("nom_client"), 120),
        customer_phone=_clean(data.get("telephone"), 40),
        customer_email=_clean(data.get("email"), 120),
        wants_human=bool(wants_human),
    )


def fallback_summary(transcript: str) -> CallSummary:
    """Résumé minimal si Groq ne répond pas : la première phrase du client."""
    for line in transcript.splitlines():
        if line.startswith("Client :"):
            first = line[len("Client :"):].strip()
            return CallSummary(
                summary=f"Résumé automatique indisponible. Le client a commencé par : « {first[:300]} »",
                main_topic=first[:60],
            )
    return CallSummary()


class CallSummarizer:
    def __init__(self, api_key: str, model: str = "llama-3.3-70b-versatile", timeout_sec: float = 20):
        self.api_key = api_key
        self.model = model
        self.timeout_sec = timeout_sec

    async def summarize(self, transcript: str) -> CallSummary:
        if not transcript.strip():
            return CallSummary()
        if not self.api_key:
            logger.warning("GROQ_API_KEY absent : résumé de secours")
            return fallback_summary(transcript)

        payload = {
            "model": self.model,
            "temperature": 0.2,
            "response_format": {"type": "json_object"},
            "messages": [
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": transcript[-MAX_TRANSCRIPT_CHARS:]},
            ],
        }
        headers = {"Authorization": f"Bearer {self.api_key}"}
        try:
            import aiohttp  # fourni par livekit-agents

            timeout = aiohttp.ClientTimeout(total=self.timeout_sec)
            async with aiohttp.ClientSession(timeout=timeout) as http:
                async with http.post(GROQ_URL, json=payload, headers=headers) as resp:
                    if resp.status != 200:
                        body = await resp.text()
                        logger.error(f"Résumé Groq refusé ({resp.status}) : {body[:300]}")
                        return fallback_summary(transcript)
                    data = await resp.json()
            content = data["choices"][0]["message"]["content"]
        except Exception as e:  # réseau, délai dépassé, réponse inattendue
            logger.error(f"Résumé Groq impossible : {e}")
            return fallback_summary(transcript)

        summary = parse_summary(content)
        if not summary.summary:
            return fallback_summary(transcript)
        return summary
