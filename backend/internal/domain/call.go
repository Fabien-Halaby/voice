package domain

import "time"

type Sentiment string

const (
	SentimentPositive Sentiment = "positive"
	SentimentNeutral  Sentiment = "neutral"
	SentimentNegative Sentiment = "negative"
)

const (
	ChannelVoice = "voice"
	ChannelChat  = "chat"
)

type Call struct {
	ID           string    `json:"id"`
	Channel      string    `json:"channel"`
	AgentID      string    `json:"agent_id"`
	ClientID     string    `json:"client_id"`
	CompanyID    string    `json:"company_id"`
	LiveKitRoom  string    `json:"livekit_room"`
	DurationSec  int       `json:"duration_sec"`
	Transcript   string    `json:"transcript,omitempty"`
	Summary      string    `json:"summary,omitempty"`
	MainTopic    string    `json:"main_topic,omitempty"`
	Sentiment    Sentiment `json:"sentiment,omitempty"`
	WasEscalated bool      `json:"was_escalated"`
	StartedAt    time.Time `json:"started_at"`
	EndedAt      time.Time `json:"ended_at"`
	CreatedAt    time.Time `json:"created_at"`
}

type Notification struct {
	ID        string    `json:"id"`
	CompanyID string    `json:"company_id"`
	CallID    string    `json:"call_id"`
	Type      string    `json:"type"`
	Message   string    `json:"message"`
	IsRead    bool      `json:"is_read"`
	CreatedAt time.Time `json:"created_at"`
}

type AnalyticsDaily struct {
	ID           string    `json:"id"`
	CompanyID    string    `json:"company_id"`
	Date         time.Time `json:"date"`
	TotalCalls   int       `json:"total_calls"`
	ResolvedByAI int       `json:"resolved_by_ai"`
	Escalated    int       `json:"escalated"`
	AvgDuration  int       `json:"avg_duration"`
}
