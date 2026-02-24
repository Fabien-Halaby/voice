from livekit.plugins.openai import tts as openai_tts
from providers.tts.base import BaseTTS

class GroqTTS(BaseTTS):
    def __init__(self, api_key: str, voice: str = "alloy"):
        self.api_key = api_key
        self.voice = voice

    def create(self):
        return openai_tts.TTS(
            api_key=self.api_key,
            base_url="https://api.groq.com/openai/v1",
            model="playai-tts",
            voice=self.voice,
        )