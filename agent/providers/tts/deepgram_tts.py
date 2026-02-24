from livekit.plugins import deepgram
from providers.tts.base import BaseTTS

class DeepgramTTS(BaseTTS):
    def __init__(self, api_key: str, model: str = "aura-2-agathe-fr"):
        self.api_key = api_key
        self.model = model

    def create(self):
        return deepgram.TTS(
            api_key=self.api_key,
            model=self.model,
        )