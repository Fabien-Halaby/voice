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
