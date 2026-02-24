from livekit.plugins import groq
from providers.tts.base import BaseTTS

class GroqTTS(BaseTTS):
    def __init__(self, api_key: str, voice: str = "Celeste-PlayAI"):
        self.api_key = api_key
        self.voice = voice

    def create(self):
        return groq.TTS(
            api_key=self.api_key,
            model="playai-tts",
            voice=self.voice,
        )