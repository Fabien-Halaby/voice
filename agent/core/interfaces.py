from abc import ABC, abstractmethod
from typing import AsyncIterator

class STTProvider(ABC):
    @abstractmethod
    def create(self):
        """Retourne l'instance du plugin STT pour LiveKit"""
        pass

class LLMProvider(ABC):
    @abstractmethod
    def create(self):
        """Retourne l'instance du plugin LLM pour LiveKit"""
        pass

class TTSProvider(ABC):
    @abstractmethod
    def create(self):
        """Retourne l'instance du plugin TTS pour LiveKit"""
        pass