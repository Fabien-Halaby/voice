from livekit.plugins import deepgram
from providers.stt.base import BaseSTT

class DeepgramSTT(BaseSTT):
    def __init__(self, api_key: str, language: str = "fr"):
        self.api_key = api_key
        self.language = language

    def create(self):
        return deepgram.STT(
            api_key=self.api_key,
            model="nova-2",
            language=self.language,
        )