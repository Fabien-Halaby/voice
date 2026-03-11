package usecase

import (
	"fmt"
	"strings"

	"github.com/google/uuid"
	"voicedesk-api/internal/domain"
	"voicedesk-api/internal/repository"
)

type AgentUsecase struct {
	agentRepo repository.AgentRepository
	userRepo  repository.UserRepository
}

func NewAgentUsecase(agentRepo repository.AgentRepository, userRepo repository.UserRepository) *AgentUsecase {
	return &AgentUsecase{agentRepo: agentRepo, userRepo: userRepo}
}

type AgentInput struct {
	CompanyID     string
	Name          string
	VoiceGender   domain.VoiceGender
	Language      string
	Personality   domain.Personality
	Greeting      string
	Farewell      string
	KnowledgeBase string
}

type AgentWithCompany struct {
	Agent   domain.Agent
	Company *domain.Company
}

func (u *AgentUsecase) Create(input AgentInput) (*domain.Agent, error) {
	slug := fmt.Sprintf("%s-%s",
		strings.ToLower(strings.ReplaceAll(input.Name, " ", "-")),
		uuid.New().String()[:8],
	)

	agent := &domain.Agent{
		ID:            uuid.New().String(),
		CompanyID:     input.CompanyID,
		Name:          input.Name,
		VoiceGender:   input.VoiceGender,
		Language:      input.Language,
		Personality:   input.Personality,
		Greeting:      input.Greeting,
		Farewell:      input.Farewell,
		KnowledgeBase: input.KnowledgeBase,
		IsActive:      true,
		Slug:          slug,
	}

	return u.agentRepo.Create(agent)
}

func (u *AgentUsecase) GetByCompanyID(companyID string) (*domain.Agent, error) {
	return u.agentRepo.FindByCompanyID(companyID)
}

func (u *AgentUsecase) GetBySlug(slug string) (*AgentWithCompany, error) {
	agent, err := u.agentRepo.FindBySlug(slug)
	if err != nil {
		return nil, err
	}
	company, _ := u.userRepo.FindCompanyByID(agent.CompanyID)
	return &AgentWithCompany{Agent: *agent, Company: company}, nil
}

func (u *AgentUsecase) GetAll() ([]AgentWithCompany, error) {
	agents, err := u.agentRepo.FindAll()
	if err != nil {
		return nil, err
	}

	result := make([]AgentWithCompany, 0, len(agents))
	for _, agent := range agents {
		company, err := u.userRepo.FindCompanyByID(agent.CompanyID)
		if err != nil {
			result = append(result, AgentWithCompany{Agent: agent, Company: nil})
			fmt.Printf("Erreur récupération company pour agent %s: %v\n", agent.ID, err)
			continue
		}
		result = append(result, AgentWithCompany{Agent: agent, Company: company})
	}

	return result, nil
}

func (u *AgentUsecase) Update(id string, input AgentInput) (*domain.Agent, error) {
	agent, err := u.agentRepo.FindByID(id)
	if err != nil {
		return nil, domain.ErrNotFound
	}

	agent.Name          = input.Name
	agent.VoiceGender   = input.VoiceGender
	agent.Language      = input.Language
	agent.Personality   = input.Personality
	agent.Greeting      = input.Greeting
	agent.Farewell      = input.Farewell
	agent.KnowledgeBase = input.KnowledgeBase

	return u.agentRepo.Update(agent)
}