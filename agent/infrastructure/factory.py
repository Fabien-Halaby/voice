from core.interfaces import STTProvider, LLMProvider, TTSProvider
from infrastructure.config import Config
from providers.stt.deepgram_stt import DeepgramSTT
from providers.llm.groq_llm import GroqLLM
from providers.tts.deepgram_tts import DeepgramTTS

class ProviderFactory:
    def __init__(self, config: Config):
        self.config = config

    def create_stt(self) -> STTProvider:
        match self.config.stt_provider:
            case "deepgram":
                return DeepgramSTT(api_key=self.config.deepgram_api_key)
            case _:
                raise ValueError(f"STT provider inconnu: {self.config.stt_provider}")

    def create_llm(self) -> LLMProvider:
        match self.config.llm_provider:
            case "groq":
                return GroqLLM(api_key=self.config.groq_api_key)
            case _:
                raise ValueError(f"LLM provider inconnu: {self.config.llm_provider}")

    def create_tts(self) -> TTSProvider:
        match self.config.tts_provider:
            case "deepgram":
                return DeepgramTTS(
                    api_key=self.config.deepgram_api_key,
                    model=self.config.deepgram_tts_model,
                )
            case _:
                raise ValueError(f"TTS provider inconnu: {self.config.tts_provider}")