package handler

import (
	"net/http"

	"github.com/gin-gonic/gin"
	"voicedesk-api/internal/dto"
	"voicedesk-api/internal/usecase"
)

type CompanyHandler struct {
	authUC    *usecase.AuthUsecase
	companyUC *usecase.CompanyUsecase
}

func NewCompanyHandler(authUC *usecase.AuthUsecase, companyUC *usecase.CompanyUsecase) *CompanyHandler {
	return &CompanyHandler{authUC: authUC, companyUC: companyUC}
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

func (h *CompanyHandler) GetAll(c *gin.Context) {
	companies, err := h.companyUC.GetAll()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erreur récupération"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"companies": companies})
}

func (h *CompanyHandler) GetByID(c *gin.Context) {
	id := c.Param("id")

	company, err := h.companyUC.GetByID(id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Entreprise introuvable"})
		return
	}
	c.JSON(http.StatusOK, company)
}