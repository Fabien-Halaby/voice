from livekit.plugins import groq
from providers.llm.base import BaseLLM

class GroqLLM(BaseLLM):
    def __init__(self, api_key: str, model: str = "llama-3.3-70b-versatile"):
        self.api_key = api_key
        self.model = model

    def create(self):
        return groq.LLM(
            api_key=self.api_key,
            model=self.model,
        )