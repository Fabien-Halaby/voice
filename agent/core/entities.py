from dataclasses import dataclass, field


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
    """État d'un appel en cours, partagé entre l'agent et la fin d'appel."""

    room_name: str
    agent_config: AgentConfig
    call_id: str | None = None
    transcript: list[str] = field(default_factory=list)
    was_escalated: bool = False
    escalation_reason: str = ""
    bookings: list[str] = field(default_factory=list)

    def add_transcript(self, speaker: str, text: str) -> None:
        text = (text or "").strip()
        if text:
            self.transcript.append(f"{speaker} : {text}")

    def full_transcript(self) -> str:
        return "\n".join(self.transcript)

    def has_customer_speech(self) -> bool:
        return any(line.startswith("Client :") for line in self.transcript)


@dataclass
class CallSummary:
    summary: str = ""
    main_topic: str = ""
    sentiment: str = "neutral"
    customer_name: str = ""
    customer_phone: str = ""
    customer_email: str = ""
    wants_human: bool = False

    def contact_line(self) -> str:
        parts = [p for p in (self.customer_name, self.customer_phone, self.customer_email) if p]
        return " · ".join(parts)


@dataclass
class CallResult:
    call_id: str
    transcript: str
    summary: str
    main_topic: str
    sentiment: str
    was_escalated: bool
    duration_sec: int
