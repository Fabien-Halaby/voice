package postgres

import (
	"context"
	"errors"
	"database/sql"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"voicedesk-api/internal/domain"
)

type UserRepo struct {
	db *pgxpool.Pool
}

func NewUserRepo(db *pgxpool.Pool) *UserRepo {
	return &UserRepo{db: db}
}

// ── Structs internes (row mapping) ────────────────────

type userRow struct {
	ID           string
	Email        string
	FullName     string
	Role         string
	AvatarURL    string
	PasswordHash string
}

type companyRow struct {
	ID          string
	UserID      string
	Name        string
	Sector      string
	Description string
	LogoURL     string
}

// ── Implémentations ───────────────────────────────────

func (r *UserRepo) Create(user *domain.User, passwordHash string) (*domain.User, error) {
	query := `
		INSERT INTO users (id, email, full_name, role, password_hash)
		VALUES ($1, $2, $3, $4, $5)
		RETURNING id, email, full_name, role, COALESCE(avatar_url, '')
	`

	var row userRow
	err := r.db.QueryRow(context.Background(), query,
		user.ID, user.Email, user.FullName, string(user.Role), passwordHash,
	).Scan(&row.ID, &row.Email, &row.FullName, &row.Role, &row.AvatarURL)

	if err != nil {
		return nil, domain.ErrAlreadyExists
	}

	return rowToUser(row), nil
}

func (r *UserRepo) FindByEmail(email string) (*domain.User, string, error) {
	query := `
		SELECT id, email, full_name, role,
		       COALESCE(avatar_url, ''), COALESCE(password_hash, '')
		FROM users
		WHERE email = $1
	`

	var row userRow
	err := r.db.QueryRow(context.Background(), query, email).
		Scan(&row.ID, &row.Email, &row.FullName, &row.Role, &row.AvatarURL, &row.PasswordHash)

	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, "", domain.ErrNotFound
		}
		return nil, "", domain.ErrInternal
	}

	return rowToUser(row), row.PasswordHash, nil
}

func (r *UserRepo) FindByID(id string) (*domain.User, error) {
	query := `
		SELECT id, email, full_name, role, COALESCE(avatar_url, '')
		FROM users
		WHERE id = $1
	`

	var row userRow
	err := r.db.QueryRow(context.Background(), query, id).
		Scan(&row.ID, &row.Email, &row.FullName, &row.Role, &row.AvatarURL)

	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, domain.ErrNotFound
		}
		return nil, domain.ErrInternal
	}

	return rowToUser(row), nil
}

// ── Company ───────────────────────────────────────────
func (r *UserRepo) CreateCompany(company *domain.Company) (*domain.Company, error) {
	query := `
		INSERT INTO companies (id, user_id, name, sector, description)
		VALUES ($1, $2, $3, $4, $5)
		RETURNING id, user_id, name, COALESCE(sector, ''), COALESCE(description, '')
	`

	var row companyRow
	err := r.db.QueryRow(context.Background(), query,
		company.ID, company.UserID, company.Name, company.Sector, company.Description,
	).Scan(&row.ID, &row.UserID, &row.Name, &row.Sector, &row.Description)

	if err != nil {
		return nil, domain.ErrInternal
	}

	return rowToCompany(row), nil
}

func (r *UserRepo) FindCompanyByUserID(userID string) (*domain.Company, error) {
	query := `
		SELECT id, user_id, name, COALESCE(sector, ''), COALESCE(description, '')
		FROM companies
		WHERE user_id = $1
	`

	var row companyRow
	err := r.db.QueryRow(context.Background(), query, userID).
		Scan(&row.ID, &row.UserID, &row.Name, &row.Sector, &row.Description)

	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, domain.ErrNotFound
		}
		return nil, domain.ErrInternal
	}

	return rowToCompany(row), nil
}

// ── Mappers ───────────────────────────────────────────

func rowToUser(row userRow) *domain.User {
	return &domain.User{
		ID:        row.ID,
		Email:     row.Email,
		FullName:  row.FullName,
		Role:      domain.Role(row.Role),
		AvatarURL: row.AvatarURL,
	}
}

func rowToCompany(row companyRow) *domain.Company {
	return &domain.Company{
		ID:          row.ID,
		UserID:      row.UserID,
		Name:        row.Name,
		Sector:      row.Sector,
		Description: row.Description,
	}
}


func (r *UserRepo) FindAllCompanies() ([]domain.Company, error) {
	rows, err := r.db.Query(context.Background(), `
		SELECT id, user_id, name, sector, logo_url, description, created_at
		FROM companies
		ORDER BY created_at DESC
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var companies []domain.Company
	for rows.Next() {
		var c domain.Company
		err := rows.Scan(&c.ID, &c.UserID, &c.Name, &c.Sector, &c.LogoURL, &c.Description, &c.CreatedAt)
		if err != nil {
			return nil, err
		}
		companies = append(companies, c)
	}
	return companies, nil
}

func (r *UserRepo) FindCompanyByID(id string) (*domain.Company, error) {
	var c domain.Company
	var logoURL sql.NullString
	err := r.db.QueryRow(context.Background(), `
		SELECT id, user_id, name, sector, logo_url, description, created_at
		FROM companies
		WHERE id = $1
	`, id).Scan(&c.ID, &c.UserID, &c.Name, &c.Sector, &logoURL, &c.Description, &c.CreatedAt)
	if err != nil {
		return nil, err
	}

	if logoURL.Valid {
        c.LogoURL = logoURL.String
    }
	return &c, nil
}