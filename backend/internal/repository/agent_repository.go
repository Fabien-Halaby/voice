package repository

import "voicedesk-api/internal/domain"

type AgentRepository interface {
	Create(agent *domain.Agent) (*domain.Agent, error)
	FindByCompanyID(companyID string) (*domain.Agent, error)
	FindByID(id string) (*domain.Agent, error)
	FindBySlug(slug string) (*domain.Agent, error)
	Update(agent *domain.Agent) (*domain.Agent, error)
	FindAll() ([]domain.Agent, error)
}
