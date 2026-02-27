package usecase

import (
	"voicedesk-api/internal/domain"
	"voicedesk-api/internal/repository"
)

type CompanyUsecase struct {
	userRepo repository.UserRepository
}

func NewCompanyUsecase(userRepo repository.UserRepository) *CompanyUsecase {
	return &CompanyUsecase{userRepo: userRepo}
}

func (u *CompanyUsecase) GetAll() ([]domain.Company, error) {
	return u.userRepo.FindAllCompanies()
}

func (u *CompanyUsecase) GetByID(id string) (*domain.Company, error) {
	return u.userRepo.FindCompanyByID(id)
}