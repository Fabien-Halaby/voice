package handlers

import (
    "net/http"
    "github.com/gin-gonic/gin"
    "github.com/google/uuid"
)

type AgentConfig struct {
    Name          string `json:"name" binding:"required"`
    VoiceGender   string `json:"voice_gender"`
    Language      string `json:"language"`
    Personality   string `json:"personality"`
    Greeting      string `json:"greeting"`
    KnowledgeBase string `json:"knowledge_base"`
}

func GetAgent(c *gin.Context) {
    // TODO: récupérer depuis Supabase
    c.JSON(http.StatusOK, gin.H{
        "message": "TODO: connecter Supabase",
    })
}

func CreateAgent(c *gin.Context) {
    var req AgentConfig
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    agentID := uuid.New().String()
    slug := req.Name + "-" + agentID[:8]

    // TODO: sauvegarder en Supabase

    c.JSON(http.StatusCreated, gin.H{
        "agent_id": agentID,
        "slug":     slug,
        "message":  "Agent créé avec succès",
    })
}

func UpdateAgent(c *gin.Context) {
    agentID := c.Param("id")
    var req AgentConfig
    if err := c.ShouldBindJSON(&req); err != nil {
        c.JSON(http.StatusBadRequest, gin.H{"error": err.Error()})
        return
    }

    // TODO: mettre à jour en Supabase

    c.JSON(http.StatusOK, gin.H{
        "agent_id": agentID,
        "message":  "Agent mis à jour",
    })
}

func GetPublicAgent(c *gin.Context) {
    slug := c.Param("slug")
    // TODO: récupérer depuis Supabase
    c.JSON(http.StatusOK, gin.H{
        "slug":    slug,
        "message": "TODO: connecter Supabase",
    })
}
