package usecase

import (
	"os"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
	"golang.org/x/crypto/bcrypt"
	"voicedesk-api/internal/domain"
	"voicedesk-api/internal/repository"
)

type AuthUsecase struct {
	userRepo repository.UserRepository
}

func NewAuthUsecase(userRepo repository.UserRepository) *AuthUsecase {
	return &AuthUsecase{userRepo: userRepo}
}

type RegisterInput struct {
	Email    string
	Password string
	FullName string
	Role     domain.Role
}

type AuthOutput struct {
	Token string
	User  *domain.User
}

func (u *AuthUsecase) Register(input RegisterInput) (*AuthOutput, error) {
	hash, err := bcrypt.GenerateFromPassword([]byte(input.Password), bcrypt.DefaultCost)
	if err != nil {
		return nil, domain.ErrInternal
	}

	user := &domain.User{
		ID:       uuid.New().String(),
		Email:    input.Email,
		FullName: input.FullName,
		Role:     input.Role,
	}

	created, err := u.userRepo.Create(user, string(hash))
	if err != nil {
		return nil, err
	}

	token, err := generateJWT(created.ID, string(created.Role))
	if err != nil {
		return nil, domain.ErrInternal
	}

	return &AuthOutput{Token: token, User: created}, nil
}

func (u *AuthUsecase) Login(email, password string) (*AuthOutput, error) {
	user, hash, err := u.userRepo.FindByEmail(email)
	if err != nil {
		return nil, domain.ErrUnauthorized
	}

	if err := bcrypt.CompareHashAndPassword([]byte(hash), []byte(password)); err != nil {
		return nil, domain.ErrUnauthorized
	}

	token, err := generateJWT(user.ID, string(user.Role))
	if err != nil {
		return nil, domain.ErrInternal
	}

	return &AuthOutput{Token: token, User: user}, nil
}

// ── Company ───────────────────────────────────────────

func (u *AuthUsecase) SetupCompany(userID, name, sector, description string) (*domain.Company, error) {
	company := &domain.Company{
		ID:          uuid.New().String(),
		UserID:      userID,
		Name:        name,
		Sector:      sector,
		Description: description,
	}
	return u.userRepo.CreateCompany(company)
}

func (u *AuthUsecase) GetCompany(userID string) (*domain.Company, error) {
	return u.userRepo.FindCompanyByUserID(userID)
}

// ── Company ───────────────────────────────────────────

func generateJWT(userID, role string) (string, error) {
	claims := jwt.MapClaims{
		"user_id": userID,
		"role":    role,
		"exp":     time.Now().Add(30 * 24 * time.Hour).Unix(),
	}
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString([]byte(os.Getenv("JWT_SECRET")))
}
