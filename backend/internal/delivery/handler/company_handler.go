package handler

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"voicedesk-api/internal/dto"
	"voicedesk-api/internal/usecase"
)

type CompanyHandler struct {
	authUC *usecase.AuthUsecase
}

func NewCompanyHandler(authUC *usecase.AuthUsecase) *CompanyHandler {
	return &CompanyHandler{authUC: authUC}
}

func (h *CompanyHandler) Setup(c *gin.Context) {
	userID := c.GetString("user_id")

	var req dto.SetupCompanyRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	company, err := h.authUC.SetupCompany(userID, req.Name, req.Sector, req.Description)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erreur création entreprise"})
		return
	}

	c.JSON(http.StatusCreated, dto.ToCompanyResponse(company))
}

func (h *CompanyHandler) Get(c *gin.Context) {
	userID := c.GetString("user_id")

	company, err := h.authUC.GetCompany(userID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Entreprise introuvable"})
		return
	}

	c.JSON(http.StatusOK, dto.ToCompanyResponse(company))
}