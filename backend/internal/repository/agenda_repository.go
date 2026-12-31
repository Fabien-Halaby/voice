package repository

import "voicedesk-api/internal/domain"

type AgendaRepository interface {
	GetSettings(companyID string) (*domain.AgendaSettings, error)
	SaveSettings(companyID string, settings *domain.AgendaSettings) error
	ListUpcoming(companyID string, limit int) ([]domain.Appointment, error)
	Cancel(id, companyID string) error
}
