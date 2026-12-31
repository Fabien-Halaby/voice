package handler

import (
	"errors"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
	"voicedesk-api/internal/domain"
	"voicedesk-api/internal/usecase"
)

type AgendaHandler struct {
	agendaUC *usecase.AgendaUsecase
}

func NewAgendaHandler(agendaUC *usecase.AgendaUsecase) *AgendaHandler {
	return &AgendaHandler{agendaUC: agendaUC}
}

func (h *AgendaHandler) Get(c *gin.Context) {
	s, err := h.agendaUC.GetSettings(c.GetString("company_id"))
	if err != nil {
		writeAgendaError(c, err)
		return
	}
	c.JSON(http.StatusOK, s)
}

func (h *AgendaHandler) Save(c *gin.Context) {
	var req domain.AgendaSettings
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Réglages invalides"})
		return
	}
	s, err := h.agendaUC.SaveSettings(c.GetString("company_id"), &req)
	if err != nil {
		writeAgendaError(c, err)
		return
	}
	c.JSON(http.StatusOK, s)
}

func (h *AgendaHandler) ListAppointments(c *gin.Context) {
	list, err := h.agendaUC.ListUpcoming(c.GetString("company_id"))
	if err != nil {
		writeAgendaError(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{"appointments": list})
}

func (h *AgendaHandler) CancelAppointment(c *gin.Context) {
	if err := h.agendaUC.Cancel(c.Param("id"), c.GetString("company_id")); err != nil {
		writeAgendaError(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{"message": "Rendez-vous annulé"})
}

func writeAgendaError(c *gin.Context, err error) {
	switch {
	case errors.Is(err, domain.ErrInvalidInput):
		msg := strings.TrimPrefix(err.Error(), domain.ErrInvalidInput.Error()+": ")
		c.JSON(http.StatusBadRequest, gin.H{"error": msg})
	case errors.Is(err, domain.ErrUnauthorized):
		c.JSON(http.StatusForbidden, gin.H{"error": "Réservé aux comptes entreprise"})
	case errors.Is(err, domain.ErrNotFound):
		c.JSON(http.StatusNotFound, gin.H{"error": "Introuvable"})
	default:
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erreur serveur"})
	}
}
