package domain

import "time"

type Personality string
type VoiceGender string

const (
	PersonalityFriendly     Personality = "friendly"
	PersonalityFormal       Personality = "formal"
	PersonalityProfessional Personality = "professional"

	VoiceMale   VoiceGender = "male"
	VoiceFemale VoiceGender = "female"
)

type Agent struct {
	ID            string      `json:"id"`
	CompanyID     string      `json:"company_id"`
	Name          string      `json:"name"`
	VoiceGender   VoiceGender `json:"voice_gender"`
	Language      string      `json:"language"`
	Personality   Personality `json:"personality"`
	Greeting      string      `json:"greeting"`
	Farewell      string      `json:"farewell"`
	KnowledgeBase string      `json:"knowledge_base"`
	IsActive      bool        `json:"is_active"`
	Slug          string      `json:"slug"`
	CreatedAt     time.Time   `json:"created_at"`
}
