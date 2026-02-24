package dto

import "voicedesk-api/internal/domain"

// ── Requêtes ──────────────────────────────────────────

type RegisterRequest struct {
	Email    string      `json:"email"     binding:"required,email"`
	Password string      `json:"password"  binding:"required,min=6"`
	FullName string      `json:"full_name" binding:"required"`
	Role     domain.Role `json:"role"      binding:"required,oneof=company client"`
}

type LoginRequest struct {
	Email    string `json:"email"    binding:"required,email"`
	Password string `json:"password" binding:"required"`
}

// ── Réponses ──────────────────────────────────────────

type AuthResponse struct {
	Token string      `json:"token"`
	User  *UserResponse `json:"user"`
}

type UserResponse struct {
	ID       string      `json:"id"`
	Email    string      `json:"email"`
	FullName string      `json:"full_name"`
	Role     domain.Role `json:"role"`
}

func ToUserResponse(u *domain.User) *UserResponse {
	return &UserResponse{
		ID:       u.ID,
		Email:    u.Email,
		FullName: u.FullName,
		Role:     u.Role,
	}
}


// ── Company ───────────────────────────────────────────

type SetupCompanyRequest struct {
	Name        string `json:"name"        binding:"required"`
	Sector      string `json:"sector"`
	Description string `json:"description"`
}

type CompanyResponse struct {
	ID          string `json:"id"`
	Name        string `json:"name"`
	Sector      string `json:"sector"`
	Description string `json:"description"`
}

func ToCompanyResponse(c *domain.Company) *CompanyResponse {
	return &CompanyResponse{
		ID:          c.ID,
		Name:        c.Name,
		Sector:      c.Sector,
		Description: c.Description,
	}
}