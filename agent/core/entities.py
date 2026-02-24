from dataclasses import dataclass, field
from typing import Optional

@dataclass
class AgentConfig:
    id: str
    company_id: str
    name: str
    voice_gender: str
    language: str
    personality: str
    greeting: str
    farewell: str
    knowledge_base: str
    slug: str

@dataclass
class CallSession:
    call_id: str
    room_name: str
    agent_config: AgentConfig
    transcript: list[str] = field(default_factory=list)

    def add_transcript(self, speaker: str, text: str) -> None:
        self.transcript.append(f"{speaker}: {text}")

    def full_transcript(self) -> str:
        return "\n".join(self.transcript)