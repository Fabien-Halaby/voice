package postgres

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"voicedesk-api/internal/domain"
)

type AgendaRepo struct {
	db *pgxpool.Pool
}

func NewAgendaRepo(db *pgxpool.Pool) *AgendaRepo {
	return &AgendaRepo{db: db}
}

func (r *AgendaRepo) GetSettings(companyID string) (*domain.AgendaSettings, error) {
	ctx := context.Background()
	s := &domain.AgendaSettings{Hours: []domain.BusinessHours{}}

	err := r.db.QueryRow(ctx,
		`SELECT slot_minutes, timezone FROM companies WHERE id = $1`, companyID,
	).Scan(&s.SlotMinutes, &s.Timezone)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, domain.ErrNotFound
		}
		return nil, domain.ErrInternal
	}

	rows, err := r.db.Query(ctx, `
		SELECT weekday, to_char(open_time, 'HH24:MI'), to_char(close_time, 'HH24:MI')
		FROM business_hours
		WHERE company_id = $1
		ORDER BY weekday
	`, companyID)
	if err != nil {
		return nil, domain.ErrInternal
	}
	defer rows.Close()

	for rows.Next() {
		var h domain.BusinessHours
		var weekday int16
		if err := rows.Scan(&weekday, &h.OpenTime, &h.CloseTime); err != nil {
			return nil, domain.ErrInternal
		}
		h.Weekday = int(weekday)
		s.Hours = append(s.Hours, h)
	}
	if rows.Err() != nil {
		return nil, domain.ErrInternal
	}
	return s, nil
}

// SaveSettings remplace tous les horaires de l'entreprise en une transaction.
func (r *AgendaRepo) SaveSettings(companyID string, s *domain.AgendaSettings) error {
	ctx := context.Background()
	tx, err := r.db.Begin(ctx)
	if err != nil {
		return domain.ErrInternal
	}
	defer tx.Rollback(ctx)

	tag, err := tx.Exec(ctx,
		`UPDATE companies SET slot_minutes = $1, timezone = $2 WHERE id = $3`,
		s.SlotMinutes, s.Timezone, companyID,
	)
	if err != nil {
		return domain.ErrInternal
	}
	if tag.RowsAffected() == 0 {
		return domain.ErrNotFound
	}

	if _, err := tx.Exec(ctx, `DELETE FROM business_hours WHERE company_id = $1`, companyID); err != nil {
		return domain.ErrInternal
	}
	for _, h := range s.Hours {
		if _, err := tx.Exec(ctx, `
			INSERT INTO business_hours (company_id, weekday, open_time, close_time)
			VALUES ($1, $2, $3::time, $4::time)
		`, companyID, h.Weekday, h.OpenTime, h.CloseTime); err != nil {
			return domain.ErrInternal
		}
	}

	if err := tx.Commit(ctx); err != nil {
		return domain.ErrInternal
	}
	return nil
}

func (r *AgendaRepo) ListUpcoming(companyID string, limit int) ([]domain.Appointment, error) {
	rows, err := r.db.Query(context.Background(), `
		SELECT a.id, a.company_id, COALESCE(a.call_id::text, ''),
		       a.customer_name, a.customer_phone, COALESCE(a.reason, ''),
		       a.starts_at, a.ends_at,
		       to_char(a.starts_at AT TIME ZONE c.timezone, 'YYYY-MM-DD HH24:MI'),
		       a.status
		FROM appointments a
		JOIN companies c ON c.id = a.company_id
		WHERE a.company_id = $1
		  AND a.ends_at >= now() - interval '1 day'
		ORDER BY a.starts_at
		LIMIT $2
	`, companyID, limit)
	if err != nil {
		return nil, domain.ErrInternal
	}
	defer rows.Close()

	list := []domain.Appointment{}
	for rows.Next() {
		var a domain.Appointment
		if err := rows.Scan(
			&a.ID, &a.CompanyID, &a.CallID,
			&a.CustomerName, &a.CustomerPhone, &a.Reason,
			&a.StartsAt, &a.EndsAt, &a.LocalStart, &a.Status,
		); err != nil {
			return nil, domain.ErrInternal
		}
		list = append(list, a)
	}
	if rows.Err() != nil {
		return nil, domain.ErrInternal
	}
	return list, nil
}

func (r *AgendaRepo) Cancel(id, companyID string) error {
	tag, err := r.db.Exec(context.Background(), `
		UPDATE appointments SET status = 'cancelled'
		WHERE id = $1 AND company_id = $2 AND status = 'booked'
	`, id, companyID)
	if err != nil {
		return domain.ErrInternal
	}
	if tag.RowsAffected() == 0 {
		return domain.ErrNotFound
	}
	return nil
}
