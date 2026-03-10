package dto

import "voicedesk-api/internal/domain"

// ── Requêtes ──────────────────────────────────────────

type CreateAgentRequest struct {
	Name          string             `json:"name"           binding:"required"`
	VoiceGender   domain.VoiceGender `json:"voice_gender"   binding:"required,oneof=male female"`
	Language      string             `json:"language"       binding:"required"`
	Personality   domain.Personality `json:"personality"    binding:"required,oneof=friendly formal professional"`
	Greeting      string             `json:"greeting"       binding:"required"`
	Farewell      string             `json:"farewell"`
	KnowledgeBase string             `json:"knowledge_base" binding:"required"`
}

type UpdateAgentRequest struct {
	Name          string             `json:"name"`
	VoiceGender   domain.VoiceGender `json:"voice_gender"`
	Language      string             `json:"language"`
	Personality   domain.Personality `json:"personality"`
	Greeting      string             `json:"greeting"`
	Farewell      string             `json:"farewell"`
	KnowledgeBase string             `json:"knowledge_base"`
}

// ── Réponses ──────────────────────────────────────────

type AgentResponse struct {
	ID          string             `json:"id"`
	Name        string             `json:"name"`
	VoiceGender domain.VoiceGender `json:"voice_gender"`
	Language    string             `json:"language"`
	Personality domain.Personality `json:"personality"`
	Greeting    string             `json:"greeting"`
	Farewell    string             `json:"farewell"`
	IsActive    bool               `json:"is_active"`
	Slug        string             `json:"slug"`
}

type PublicAgentResponse struct {
	ID       string `json:"id"`
	Name     string `json:"name"`
	Language string `json:"language"`
	Greeting string `json:"greeting"`
	Slug     string `json:"slug"`
}

func ToAgentResponse(a *domain.Agent) *AgentResponse {
	return &AgentResponse{
		ID:          a.ID,
		Name:        a.Name,
		VoiceGender: a.VoiceGender,
		Language:    a.Language,
		Personality: a.Personality,
		Greeting:    a.Greeting,
		Farewell:    a.Farewell,
		IsActive:    a.IsActive,
		Slug:        a.Slug,
	}
}

func ToPublicAgentResponse(a *domain.Agent) *PublicAgentResponse {
	return &PublicAgentResponse{
		ID:       a.ID,
		Name:     a.Name,
		Language: a.Language,
		Greeting: a.Greeting,
		Slug:     a.Slug,
	}
}


type PublicAgentListResponse struct {
	ID          string `json:"id"`
	Name        string `json:"name"`
	Slug        string `json:"slug"`
	Language    string `json:"language"`
	Greeting    string `json:"greeting"`
	CompanyID   string `json:"company_id"`
}

func ToPublicAgentListResponse(a *domain.Agent) *PublicAgentListResponse {
	return &PublicAgentListResponse{
		ID:        a.ID,
		Name:      a.Name,
		Slug:      a.Slug,
		Language:  a.Language,
		Greeting:  a.Greeting,
		CompanyID: a.CompanyID,
	}
}