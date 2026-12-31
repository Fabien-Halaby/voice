package postgres

import (
	"context"
	"errors"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"voicedesk-api/internal/domain"
)

type CallRepo struct {
	db *pgxpool.Pool
}

func NewCallRepo(db *pgxpool.Pool) *CallRepo {
	return &CallRepo{db: db}
}

type callRow struct {
	ID           string
	Channel      string
	AgentID      string
	ClientID     string
	CompanyID    string
	LiveKitRoom  string
	DurationSec  int
	Transcript   string
	Summary      string
	MainTopic    string
	Sentiment    string
	WasEscalated bool
	StartedAt    time.Time
	EndedAt      time.Time
}

func (r *CallRepo) Create(call *domain.Call) (*domain.Call, error) {
	query := `
		INSERT INTO calls (id, agent_id, client_id, company_id, livekit_room, started_at, channel)
		VALUES ($1, $2, $3, $4, $5, $6, $7)
		RETURNING id, agent_id, client_id, company_id, livekit_room, started_at
	`

	var row callRow
	err := r.db.QueryRow(context.Background(), query,
		call.ID, call.AgentID, call.ClientID,
		call.CompanyID, call.LiveKitRoom, call.StartedAt, channelOrDefault(call.Channel),
	).Scan(
		&row.ID, &row.AgentID, &row.ClientID,
		&row.CompanyID, &row.LiveKitRoom, &row.StartedAt,
	)

	if err != nil {
		return nil, domain.ErrInternal
	}

	call.StartedAt = row.StartedAt
	return call, nil
}

// Update enregistre la fin d'un appel.
// Il ne remplace jamais une valeur déjà écrite par une valeur vide : l'agent
// vocal et l'application mobile écrivent tous les deux à la fin de l'appel,
// dans un ordre qui n'est pas garanti.
func (r *CallRepo) Update(call *domain.Call) (*domain.Call, error) {
	query := `
		UPDATE calls SET
			duration_sec  = COALESCE(duration_sec, $1),
			transcript    = COALESCE(NULLIF($2, ''), transcript),
			summary       = COALESCE(NULLIF($3, ''), summary),
			main_topic    = COALESCE(NULLIF($4, ''), main_topic),
			sentiment     = COALESCE(NULLIF($5, ''), sentiment),
			was_escalated = COALESCE(was_escalated, false) OR $6,
			ended_at      = COALESCE(ended_at, $7)
		WHERE id = $8
		RETURNING id, agent_id, client_id, company_id, livekit_room,
		          COALESCE(duration_sec, 0), COALESCE(transcript,''), COALESCE(summary,''),
		          COALESCE(main_topic,''), COALESCE(sentiment,''),
		          COALESCE(was_escalated, false), started_at, COALESCE(ended_at, NOW()), channel
	`
	var row callRow
	err := r.db.QueryRow(context.Background(), query,
		call.DurationSec, call.Transcript, call.Summary,
		call.MainTopic, string(call.Sentiment), call.WasEscalated,
		call.EndedAt, call.ID,
	).Scan(
		&row.ID, &row.AgentID, &row.ClientID, &row.CompanyID,
		&row.LiveKitRoom, &row.DurationSec, &row.Transcript, &row.Summary,
		&row.MainTopic, &row.Sentiment, &row.WasEscalated,
		&row.StartedAt, &row.EndedAt, &row.Channel,
	)

	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, domain.ErrNotFound
		}
		return nil, domain.ErrInternal
	}

	return rowToCall(row), nil
}

func (r *CallRepo) FindByID(id string) (*domain.Call, error) {
	query := `
		SELECT id, agent_id, client_id, company_id, livekit_room,
		       COALESCE(duration_sec, 0),
		       COALESCE(transcript,''), COALESCE(summary,''),
		       COALESCE(main_topic,''), COALESCE(sentiment,''),
		       COALESCE(was_escalated, false), started_at,
		       COALESCE(ended_at, NOW()), channel
		FROM calls WHERE id = $1
	`

	var row callRow
	err := r.db.QueryRow(context.Background(), query, id).Scan(
		&row.ID, &row.AgentID, &row.ClientID, &row.CompanyID,
		&row.LiveKitRoom, &row.DurationSec, &row.Transcript, &row.Summary,
		&row.MainTopic, &row.Sentiment, &row.WasEscalated,
		&row.StartedAt, &row.EndedAt, &row.Channel,
	)

	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, domain.ErrNotFound
		}
		return nil, domain.ErrInternal
	}

	return rowToCall(row), nil
}

func (r *CallRepo) FindByCompanyID(companyID string, limit int) ([]domain.Call, error) {
	query := `
		SELECT id, agent_id, client_id, company_id, livekit_room,
		       COALESCE(duration_sec, 0),
		       COALESCE(transcript,''), COALESCE(summary,''),
		       COALESCE(main_topic,''), COALESCE(sentiment,''),
		       COALESCE(was_escalated, false), started_at,
		       COALESCE(ended_at, NOW()), channel
		FROM calls
		WHERE company_id = $1
		ORDER BY created_at DESC
		LIMIT $2
	`
	return r.scanCalls(query, companyID, limit)
}

func (r *CallRepo) FindByClientID(clientID string, limit int) ([]domain.Call, error) {
	query := `
		SELECT id, agent_id, client_id, company_id, livekit_room,
		       COALESCE(duration_sec, 0),
		       COALESCE(transcript,''), COALESCE(summary,''),
		       COALESCE(main_topic,''), COALESCE(sentiment,''),
		       COALESCE(was_escalated, false), started_at,
		       COALESCE(ended_at, NOW()), channel
		FROM calls
		WHERE client_id = $1
		ORDER BY created_at DESC
		LIMIT $2
	`
	return r.scanCalls(query, clientID, limit)
}

// GetAnalytics calcule les chiffres du jour directement depuis la table calls.
// (La table analytics_daily n'était remplie par aucun service, donc le tableau
// de bord affichait toujours 0.)
func (r *CallRepo) GetAnalytics(companyID string) (*domain.AnalyticsDaily, error) {
	query := `
		SELECT
			COUNT(*),
			COUNT(*) FILTER (WHERE NOT COALESCE(was_escalated, false)),
			COUNT(*) FILTER (WHERE COALESCE(was_escalated, false)),
			COALESCE(ROUND(AVG(duration_sec)), 0)::int
		FROM calls
		WHERE company_id = $1 AND created_at >= date_trunc('day', now())
	`

	var a domain.AnalyticsDaily
	a.CompanyID = companyID

	err := r.db.QueryRow(context.Background(), query, companyID).Scan(
		&a.TotalCalls, &a.ResolvedByAI, &a.Escalated, &a.AvgDuration,
	)
	if err != nil {
		return nil, domain.ErrInternal
	}

	return &a, nil
}

func (r *CallRepo) CreateNotification(n *domain.Notification) error {
	query := `
		INSERT INTO notifications (id, company_id, call_id, type, message)
		VALUES ($1, $2, $3, $4, $5)
	`
	_, err := r.db.Exec(context.Background(), query,
		n.ID, n.CompanyID, n.CallID, n.Type, n.Message,
	)
	return err
}

func (r *CallRepo) FindNotificationsByCompany(companyID string) ([]domain.Notification, error) {
	query := `
		SELECT id, company_id, COALESCE(call_id::text, ''), COALESCE(type, ''),
		       COALESCE(message, ''), COALESCE(is_read, false), created_at
		FROM notifications
		WHERE company_id = $1
		ORDER BY created_at DESC
		LIMIT 50
	`

	rows, err := r.db.Query(context.Background(), query, companyID)
	if err != nil {
		return nil, domain.ErrInternal
	}
	defer rows.Close()

	notifications := []domain.Notification{}
	for rows.Next() {
		var n domain.Notification
		if err := rows.Scan(
			&n.ID, &n.CompanyID, &n.CallID,
			&n.Type, &n.Message, &n.IsRead, &n.CreatedAt,
		); err != nil {
			return nil, domain.ErrInternal
		}
		notifications = append(notifications, n)
	}

	return notifications, nil
}

func (r *CallRepo) MarkNotificationRead(id, companyID string) error {
	query := `UPDATE notifications SET is_read = true WHERE id = $1 AND company_id = $2`
	tag, err := r.db.Exec(context.Background(), query, id, companyID)
	if err != nil {
		return domain.ErrInternal
	}
	if tag.RowsAffected() == 0 {
		return domain.ErrNotFound
	}
	return nil
}

func (r *CallRepo) scanCalls(query string, arg interface{}, limit int) ([]domain.Call, error) {
	rows, err := r.db.Query(context.Background(), query, arg, limit)
	if err != nil {
		return nil, domain.ErrInternal
	}
	defer rows.Close()

	calls := []domain.Call{}
	for rows.Next() {
		var row callRow
		if err := rows.Scan(
			&row.ID, &row.AgentID, &row.ClientID, &row.CompanyID,
			&row.LiveKitRoom, &row.DurationSec, &row.Transcript, &row.Summary,
			&row.MainTopic, &row.Sentiment, &row.WasEscalated,
			&row.StartedAt, &row.EndedAt, &row.Channel,
		); err != nil {
			return nil, domain.ErrInternal
		}
		calls = append(calls, *rowToCall(row))
	}

	return calls, nil
}

func rowToCall(row callRow) *domain.Call {
	return &domain.Call{
		ID:           row.ID,
		Channel:      row.Channel,
		AgentID:      row.AgentID,
		ClientID:     row.ClientID,
		CompanyID:    row.CompanyID,
		LiveKitRoom:  row.LiveKitRoom,
		DurationSec:  row.DurationSec,
		Transcript:   row.Transcript,
		Summary:      row.Summary,
		MainTopic:    row.MainTopic,
		Sentiment:    domain.Sentiment(row.Sentiment),
		WasEscalated: row.WasEscalated,
		StartedAt:    row.StartedAt,
		EndedAt:      row.EndedAt,
	}
}

func channelOrDefault(channel string) string {
	if channel == domain.ChannelChat {
		return domain.ChannelChat
	}
	return domain.ChannelVoice
}
