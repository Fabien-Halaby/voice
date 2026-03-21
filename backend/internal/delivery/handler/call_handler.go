package handler

import (
	"log"
	"net/http"

	"github.com/gin-gonic/gin"
	"voicedesk-api/internal/dto"
	"voicedesk-api/internal/usecase"
)

type CallHandler struct {
	callUC *usecase.CallUsecase
}

func NewCallHandler(callUC *usecase.CallUsecase) *CallHandler {
	return &CallHandler{callUC: callUC}
}

func (h *CallHandler) Start(c *gin.Context) {
	var req dto.StartCallRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	clientID := c.GetString("user_id")

	result, err := h.callUC.Start(req.AgentID, clientID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Impossible de démarrer l'appel"})
		return
	}

	c.JSON(http.StatusOK, dto.StartCallResponse{
		CallID:     result.CallID,
		RoomName:   result.RoomName,
		Token:      result.Token,
		LiveKitURL: result.LiveKitURL,
	})
}

func (h *CallHandler) StartByCompany(c *gin.Context) {
	clientID := c.GetString("user_id")

	var req struct {
		CompanyID string `json:"company_id" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "Une erreur se produite: " + err.Error()})
		return
	}

	output, err := h.callUC.StartByCompany(req.CompanyID, clientID)
	if err != nil {
		log.Printf("Error starting call: %v", err)
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Impossible de démarrer l'appel: " + err.Error()})
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"call_id":     output.CallID,
		"room_name":   output.RoomName,
		"token":       output.Token,
		"livekit_url": output.LiveKitURL,
	})
}

func (h *CallHandler) End(c *gin.Context) {
	id := c.Param("id")

	var req dto.EndCallRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
		return
	}

	call, err := h.callUC.End(id, usecase.EndCallInput{
		Transcript:   req.Transcript,
		Summary:      req.Summary,
		MainTopic:    req.MainTopic,
		Sentiment:    req.Sentiment,
		WasEscalated: req.WasEscalated,
	})

	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Appel introuvable"})
		return
	}

	c.JSON(http.StatusOK, dto.ToCallResponse(call))
}

func (h *CallHandler) GetHistory(c *gin.Context) {
	userID   := c.GetString("user_id")
	role     := c.GetString("role")
	companyID := c.GetString("company_id")

	var calls []interface{}

	if role == "company" {
		result, err := h.callUC.GetByCompany(companyID)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Erreur récupération"})
			return
		}
		for _, call := range result {
			calls = append(calls, dto.ToCallResponse(&call))
		}
	} else {
		result, err := h.callUC.GetByClient(userID)
		if err != nil {
			c.JSON(http.StatusInternalServerError, gin.H{"error": "Erreur récupération"})
			return
		}
		for _, call := range result {
			calls = append(calls, dto.ToCallResponse(&call))
		}
	}

	c.JSON(http.StatusOK, gin.H{"calls": calls, "total": len(calls)})
}

func (h *CallHandler) GetDetail(c *gin.Context) {
	id := c.Param("id")

	call, err := h.callUC.GetByID(id)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "Appel introuvable"})
		return
	}

	c.JSON(http.StatusOK, dto.ToCallResponse(call))
}

func (h *CallHandler) GetAnalytics(c *gin.Context) {
	companyID := c.GetString("company_id")

	analytics, err := h.callUC.GetAnalytics(companyID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erreur analytics"})
		return
	}

	c.JSON(http.StatusOK, dto.AnalyticsResponse{
		TotalCalls:   analytics.TotalCalls,
		ResolvedByAI: analytics.ResolvedByAI,
		Escalated:    analytics.Escalated,
		AvgDuration:  analytics.AvgDuration,
	})
}

func (h *CallHandler) GetNotifications(c *gin.Context) {
	companyID := c.GetString("company_id")

	notifs, err := h.callUC.GetNotifications(companyID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erreur notifications"})
		return
	}

	var response []dto.NotificationResponse
	for _, n := range notifs {
		response = append(response, dto.NotificationResponse{
			ID:        n.ID,
			Type:      n.Type,
			Message:   n.Message,
			IsRead:    n.IsRead,
			CreatedAt: n.CreatedAt,
		})
	}

	c.JSON(http.StatusOK, gin.H{"notifications": response})
}

func (h *CallHandler) MarkNotificationRead(c *gin.Context) {
	id := c.Param("id")

	if err := h.callUC.MarkNotificationRead(id); err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "Erreur"})
		return
	}

	c.JSON(http.StatusOK, gin.H{"message": "Notification marquée comme lue"})
}
