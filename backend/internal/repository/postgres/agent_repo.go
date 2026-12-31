package postgres

import (
	"context"
	"errors"
	"log"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"voicedesk-api/internal/domain"
)

type AgentRepo struct {
	db *pgxpool.Pool
}

func NewAgentRepo(db *pgxpool.Pool) *AgentRepo {
	return &AgentRepo{db: db}
}

type agentRow struct {
	ID            string
	CompanyID     string
	Name          string
	VoiceGender   string
	Language      string
	Personality   string
	Greeting      string
	Farewell      string
	KnowledgeBase string
	IsActive      bool
	Slug          string
}

func (r *AgentRepo) Create(agent *domain.Agent) (*domain.Agent, error) {
	query := `
		INSERT INTO agents
			(id, company_id, name, voice_gender, language, personality,
			greeting, farewell, knowledge_base, is_active, slug)
		VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
		RETURNING id, company_id, name, voice_gender, language, personality,
		    greeting, COALESCE(farewell,''), knowledge_base, is_active, slug
	`

	var row agentRow
	err := r.db.QueryRow(context.Background(), query,
		agent.ID, agent.CompanyID, agent.Name,
		string(agent.VoiceGender), agent.Language, string(agent.Personality),
		agent.Greeting, agent.Farewell, agent.KnowledgeBase,
		agent.IsActive, agent.Slug,
	).Scan(
		&row.ID, &row.CompanyID, &row.Name, &row.VoiceGender,
		&row.Language, &row.Personality, &row.Greeting, &row.Farewell,
		&row.KnowledgeBase, &row.IsActive, &row.Slug,
	)

	if err != nil {
		log.Printf("Erreur création agent: %v", err)
		log.Printf("Agent data: %+v", agent)
		return nil, domain.ErrInternal
	}

	return rowToAgent(row), nil
}

func (r *AgentRepo) FindByCompanyID(companyID string) (*domain.Agent, error) {
	query := `
		SELECT id, company_id, name, voice_gender, language, personality,
		    greeting, COALESCE(farewell,''), knowledge_base, is_active, slug
		FROM agents
		WHERE company_id = $1
		ORDER BY is_active DESC, created_at DESC
		LIMIT 1
	`
	return r.scanAgent(query, companyID)
}

func (r *AgentRepo) FindByID(id string) (*domain.Agent, error) {
	query := `
		SELECT id, company_id, name, voice_gender, language, personality,
		    greeting, COALESCE(farewell,''), knowledge_base, is_active, slug
		FROM agents
		WHERE id = $1
	`
	return r.scanAgent(query, id)
}

func (r *AgentRepo) FindBySlug(slug string) (*domain.Agent, error) {
	query := `
		SELECT id, company_id, name, voice_gender, language, personality,
		    greeting, COALESCE(farewell,''), knowledge_base, is_active, slug
		FROM agents
		WHERE slug = $1
	`
	return r.scanAgent(query, slug)
}

func (r *AgentRepo) FindAll() ([]domain.Agent, error) {
	query := `
		SELECT id, company_id, name, voice_gender, language, personality,
		    greeting, COALESCE(farewell,''), knowledge_base, is_active, slug
		FROM agents
		WHERE is_active = true
		ORDER BY created_at DESC
	`
	rows, err := r.db.Query(context.Background(), query)
	if err != nil {
		return nil, domain.ErrInternal
	}
	defer rows.Close()

	var agents []domain.Agent
	for rows.Next() {
		var row agentRow
		err := rows.Scan(
			&row.ID, &row.CompanyID, &row.Name, &row.VoiceGender,
			&row.Language, &row.Personality, &row.Greeting, &row.Farewell,
			&row.KnowledgeBase, &row.IsActive, &row.Slug,
		)
		if err != nil {
			return nil, domain.ErrInternal
		}
		agents = append(agents, *rowToAgent(row))
	}
	if agents == nil {
		agents = []domain.Agent{}
	}
	return agents, nil
}

func (r *AgentRepo) Update(agent *domain.Agent) (*domain.Agent, error) {
	query := `
		UPDATE agents SET
			name = $1, voice_gender = $2, language = $3,
			personality = $4, greeting = $5, farewell = $6, knowledge_base = $7
		WHERE id = $8
		RETURNING id, company_id, name, voice_gender, language, personality,
		    greeting, COALESCE(farewell,''), knowledge_base, is_active, slug
	`

	var row agentRow
	err := r.db.QueryRow(context.Background(), query,
		agent.Name, string(agent.VoiceGender), agent.Language,
		string(agent.Personality), agent.Greeting, agent.Farewell,
		agent.KnowledgeBase, agent.ID,
	).Scan(
		&row.ID, &row.CompanyID, &row.Name, &row.VoiceGender,
		&row.Language, &row.Personality, &row.Greeting, &row.Farewell,
		&row.KnowledgeBase, &row.IsActive, &row.Slug,
	)

	if err != nil {
		return nil, domain.ErrInternal
	}

	return rowToAgent(row), nil
}

func (r *AgentRepo) scanAgent(query string, arg interface{}) (*domain.Agent, error) {
	var row agentRow
	err := r.db.QueryRow(context.Background(), query, arg).Scan(
		&row.ID, &row.CompanyID, &row.Name, &row.VoiceGender,
		&row.Language, &row.Personality, &row.Greeting, &row.Farewell,
		&row.KnowledgeBase, &row.IsActive, &row.Slug,
	)

	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, domain.ErrNotFound
		}
		return nil, domain.ErrInternal
	}

	return rowToAgent(row), nil
}

func rowToAgent(row agentRow) *domain.Agent {
	return &domain.Agent{
		ID:            row.ID,
		CompanyID:     row.CompanyID,
		Name:          row.Name,
		VoiceGender:   domain.VoiceGender(row.VoiceGender),
		Language:      row.Language,
		Personality:   domain.Personality(row.Personality),
		Greeting:      row.Greeting,
		Farewell:      row.Farewell,
		KnowledgeBase: row.KnowledgeBase,
		IsActive:      row.IsActive,
		Slug:          row.Slug,
	}
}
