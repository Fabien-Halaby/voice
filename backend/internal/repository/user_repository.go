package repository

import "voicedesk-api/internal/domain"

type UserRepository interface {
	Create(user *domain.User, passwordHash string) (*domain.User, error)
	FindByEmail(email string) (*domain.User, string, error)
	FindByID(id string) (*domain.User, error)
	CreateCompany(company *domain.Company) (*domain.Company, error)
	FindCompanyByUserID(userID string) (*domain.Company, error)
	FindAllCompanies() ([]domain.Company, error)
	FindCompanyByID(id string) (*domain.Company, error)
}
