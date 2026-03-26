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
		INSERT INTO calls (id, agent_id, client_id, company_id, livekit_room, started_at)
		VALUES ($1, $2, $3, $4, $5, $6)
		RETURNING id, agent_id, client_id, company_id, livekit_room, started_at
	`

	var row callRow
	err := r.db.QueryRow(context.Background(), query,
		call.ID, call.AgentID, call.ClientID,
		call.CompanyID, call.LiveKitRoom, call.StartedAt,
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

func (r *CallRepo) Update(call *domain.Call) (*domain.Call, error) {
	// query := `
	// 	UPDATE calls SET
	// 		duration_sec  = $1,
	// 		transcript    = $2,
	// 		summary       = $3,
	// 		main_topic    = $4,
	// 		sentiment     = $5,
	// 		was_escalated = $6,
	// 		ended_at      = $7
	// 	WHERE id = $8
	// 	RETURNING id, agent_id, client_id, company_id, livekit_room,
	// 	    duration_sec, COALESCE(transcript,''), COALESCE(summary,''),
	// 	    COALESCE(main_topic,''), COALESCE(sentiment,''),
	// 	    was_escalated, started_at, ended_at
	// `

	query := `
        UPDATE calls SET
            duration_sec  = $1,
            transcript    = $2,
            summary       = $3,
            main_topic    = $4,
            sentiment     = NULLIF($5, ''),
            was_escalated = $6,
            ended_at      = $7
        WHERE id = $8
        RETURNING id, agent_id, client_id, company_id, livekit_room,
                  duration_sec, COALESCE(transcript,''), COALESCE(summary,''),
                  COALESCE(main_topic,''), COALESCE(sentiment,''),
                  was_escalated, started_at, ended_at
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
		&row.StartedAt, &row.EndedAt,
	)

	if err != nil {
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
		       was_escalated, started_at,
		       COALESCE(ended_at, NOW())
		FROM calls WHERE id = $1
	`

	var row callRow
	err := r.db.QueryRow(context.Background(), query, id).Scan(
		&row.ID, &row.AgentID, &row.ClientID, &row.CompanyID,
		&row.LiveKitRoom, &row.DurationSec, &row.Transcript, &row.Summary,
		&row.MainTopic, &row.Sentiment, &row.WasEscalated,
		&row.StartedAt, &row.EndedAt,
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
		       was_escalated, started_at,
		       COALESCE(ended_at, NOW())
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
		       was_escalated, started_at,
		       COALESCE(ended_at, NOW())
		FROM calls
		WHERE client_id = $1
		ORDER BY created_at DESC
		LIMIT $2
	`
	return r.scanCalls(query, clientID, limit)
}

func (r *CallRepo) GetAnalytics(companyID string) (*domain.AnalyticsDaily, error) {
	query := `
		SELECT
			COALESCE(total_calls, 0),
			COALESCE(resolved_by_ai, 0),
			COALESCE(escalated, 0),
			COALESCE(avg_duration, 0)
		FROM analytics_daily
		WHERE company_id = $1 AND date = CURRENT_DATE
	`

	var a domain.AnalyticsDaily
	a.CompanyID = companyID

	err := r.db.QueryRow(context.Background(), query, companyID).Scan(
		&a.TotalCalls, &a.ResolvedByAI, &a.Escalated, &a.AvgDuration,
	)

	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return &a, nil
		}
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
		SELECT id, company_id, COALESCE(call_id,''), type, message, is_read, created_at
		FROM notifications
		WHERE company_id = $1
		ORDER BY created_at DESC
	`

	rows, err := r.db.Query(context.Background(), query, companyID)
	if err != nil {
		return nil, domain.ErrInternal
	}
	defer rows.Close()

	var notifications []domain.Notification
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

func (r *CallRepo) MarkNotificationRead(id string) error {
	query := `UPDATE notifications SET is_read = true WHERE id = $1`
	_, err := r.db.Exec(context.Background(), query, id)
	return err
}

func (r *CallRepo) scanCalls(query string, arg interface{}, limit int) ([]domain.Call, error) {
	rows, err := r.db.Query(context.Background(), query, arg, limit)
	if err != nil {
		return nil, domain.ErrInternal
	}
	defer rows.Close()

	var calls []domain.Call
	for rows.Next() {
		var row callRow
		if err := rows.Scan(
			&row.ID, &row.AgentID, &row.ClientID, &row.CompanyID,
			&row.LiveKitRoom, &row.DurationSec, &row.Transcript, &row.Summary,
			&row.MainTopic, &row.Sentiment, &row.WasEscalated,
			&row.StartedAt, &row.EndedAt,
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
