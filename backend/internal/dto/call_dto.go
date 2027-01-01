package dto

import (
	"time"
	"voicedesk-api/internal/domain"
)

// ── Requêtes ──────────────────────────────────────────

type StartCallRequest struct {
	AgentID string `json:"agent_id" binding:"required,uuid"`
}

type EndCallRequest struct {
	Transcript   string          `json:"transcript"`
	Summary      string          `json:"summary"`
	MainTopic    string          `json:"main_topic"`
	Sentiment    domain.Sentiment `json:"sentiment"`
	WasEscalated bool            `json:"was_escalated"`
}

// ── Réponses ──────────────────────────────────────────

type StartCallResponse struct {
	CallID     string `json:"call_id"`
	RoomName   string `json:"room_name"`
	Token      string `json:"token"`
	LiveKitURL string `json:"livekit_url"`
}

type CallResponse struct {
	ID           string           `json:"id"`
	Channel      string           `json:"channel"`
	AgentID      string           `json:"agent_id"`
	ClientID     string           `json:"client_id"`
	CompanyID    string           `json:"company_id"`
	DurationSec  int              `json:"duration_sec"`
	Transcript   string           `json:"transcript,omitempty"`
	Summary      string           `json:"summary,omitempty"`
	MainTopic    string           `json:"main_topic,omitempty"`
	Sentiment    domain.Sentiment `json:"sentiment,omitempty"`
	WasEscalated bool             `json:"was_escalated"`
	StartedAt    time.Time        `json:"started_at"`
	EndedAt      time.Time        `json:"ended_at"`
}

type AnalyticsResponse struct {
	TotalCalls   int `json:"total_calls"`
	ResolvedByAI int `json:"resolved_by_ai"`
	Escalated    int `json:"escalated"`
	AvgDuration  int `json:"avg_duration"`
}

type NotificationResponse struct {
	ID        string    `json:"id"`
	CallID    string    `json:"call_id,omitempty"`
	Type      string    `json:"type"`
	Message   string    `json:"message"`
	IsRead    bool      `json:"is_read"`
	CreatedAt time.Time `json:"created_at"`
}

type PaginatedCallsResponse struct {
	Calls []CallResponse `json:"calls"`
	Total int            `json:"total"`
}

func ToCallResponse(c *domain.Call) *CallResponse {
	channel := c.Channel
	if channel == "" {
		channel = domain.ChannelVoice
	}
	return &CallResponse{
		ID:           c.ID,
		Channel:      channel,
		AgentID:      c.AgentID,
		ClientID:     c.ClientID,
		CompanyID:    c.CompanyID,
		DurationSec:  c.DurationSec,
		Transcript:   c.Transcript,
		Summary:      c.Summary,
		MainTopic:    c.MainTopic,
		Sentiment:    c.Sentiment,
		WasEscalated: c.WasEscalated,
		StartedAt:    c.StartedAt,
		EndedAt:      c.EndedAt,
	}
}
