package handler

import (
	"net/http"
	"fmt"
	"encoding/json"

	"github.com/gin-gonic/gin"
	"voicedesk-api/internal/dto"
	"voicedesk-api/internal/usecase"
)

type AgentHandler struct {
	agentUC *usecase.AgentUsecase
}

func NewAgentHandler(agentUC *usecase.AgentUsecase) *AgentHandler {
	return &AgentHandler{agentUC: agentUC}
}

func (h *AgentHandler) Create(c *gin.Context) {
	var req dto.CreateAgentRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	companyID := c.GetString("company_id")

	agent, err := h.agentUC.Create(usecase.AgentInput{
		CompanyID:     companyID,
		Name:          req.Name,
		VoiceGender:   req.VoiceGender,
		Language:      req.Language,
		Personality:   req.Personality,
		Greeting:      req.Greeting,
		Farewell:      req.Farewell,
		KnowledgeBase: req.KnowledgeBase,
	})

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erreur création agent"})
		return
	}

	c.JSON(http.StatusCreated, dto.ToAgentResponse(agent))
}

func (h *AgentHandler) Get(c *gin.Context) {
	companyID := c.GetString("company_id")

	agent, err := h.agentUC.GetByCompanyID(companyID)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Agent introuvable"})
		return
	}

	c.JSON(http.StatusOK, dto.ToAgentResponse(agent))
}

func (h *AgentHandler) Update(c *gin.Context) {
	id := c.Param("id")

	var req dto.UpdateAgentRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	agent, err := h.agentUC.Update(id, usecase.AgentInput{
		Name:          req.Name,
		VoiceGender:   req.VoiceGender,
		Language:      req.Language,
		Personality:   req.Personality,
		Greeting:      req.Greeting,
		Farewell:      req.Farewell,
		KnowledgeBase: req.KnowledgeBase,
	})

	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erreur mise à jour"})
		return
	}

	c.JSON(http.StatusOK, dto.ToAgentResponse(agent))
}

func (h *AgentHandler) GetPublic(c *gin.Context) {
	slug := c.Param("slug")

	result, err := h.agentUC.GetBySlug(slug)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Agent introuvable"})
		return
	}

	fmt.Printf("Company trovée: %+v\n", result.Company)
	b, _ := json.Marshal(result.Company)
	fmt.Printf("Company JSON: %s\n", string(b))

	c.JSON(http.StatusOK, dto.ToPublicAgentResponse(&result.Agent, result.Company))
}

func (h *AgentHandler) GetAll(c *gin.Context) {
	agents, err := h.agentUC.GetAll()
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erreur récupération"})
		return
	}

	result := make([]*dto.PublicAgentListResponse, len(agents))
	for i, a := range agents {
		result[i] = dto.ToPublicAgentListResponse(&a.Agent, a.Company)
	}

	c.JSON(http.StatusOK, gin.H{"agents": result})
}