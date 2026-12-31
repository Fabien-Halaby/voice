import os
from dataclasses import dataclass
from dotenv import load_dotenv

load_dotenv()

@dataclass
class Config:
    # LiveKit
    livekit_url: str
    livekit_api_key: str
    livekit_api_secret: str

    # API Keys
    deepgram_api_key: str
    groq_api_key: str

    # PostgreSQL
    db_host: str
    db_port: int
    db_user: str
    db_password: str
    db_name: str

    # Providers
    stt_provider: str = "deepgram"
    llm_provider: str = "groq"
    tts_provider: str = "deepgram"
    
    # Voix
    deepgram_tts_model: str = "aura-2-agathe-fr"

    # Modèle Groq pour le résumé de fin d'appel
    groq_summary_model: str = "llama-3.3-70b-versatile"

    @classmethod
    def load(cls) -> "Config":
        return cls(
            livekit_url=os.getenv("LIVEKIT_URL", ""),
            livekit_api_key=os.getenv("LIVEKIT_API_KEY", ""),
            livekit_api_secret=os.getenv("LIVEKIT_API_SECRET", ""),
            deepgram_api_key=os.getenv("DEEPGRAM_API_KEY", ""),
            groq_api_key=os.getenv("GROQ_API_KEY", ""),
            db_host=os.getenv("DB_HOST", "127.0.0.1"),
            db_port=int(os.getenv("DB_PORT", "54322")),
            db_user=os.getenv("DB_USER", "postgres"),
            db_password=os.getenv("DB_PASSWORD", "postgres"),
            db_name=os.getenv("DB_NAME", "postgres"),
            stt_provider=os.getenv("STT_PROVIDER", "deepgram"),
            llm_provider=os.getenv("LLM_PROVIDER", "groq"),
            tts_provider=os.getenv("TTS_PROVIDER", "deepgram"),
            deepgram_tts_model=os.getenv("DEEPGRAM_TTS_MODEL", "aura-2-agathe-fr"),
            groq_summary_model=os.getenv("GROQ_SUMMARY_MODEL", "llama-3.3-70b-versatile"),
        )