package handlers

import (
    "net/http"
    "github.com/gin-gonic/gin"
)

func GetAnalytics(c *gin.Context) {
    // TODO: récupérer depuis Supabase
    c.JSON(http.StatusOK, gin.H{
        "today": gin.H{
            "total_calls":    0,
            "resolved_by_ai": 0,
            "escalated":      0,
            "avg_duration":   0,
        },
        "top_questions": []string{},
        "savings":       0,
    })
}

func GetNotifications(c *gin.Context) {
    c.JSON(http.StatusOK, gin.H{"notifications": []gin.H{}})
}

func MarkAsRead(c *gin.Context) {
    id := c.Param("id")
    c.JSON(http.StatusOK, gin.H{"message": "Lu", "id": id})
}

func GetQRCode(c *gin.Context) {
    agentID := c.Param("agentId")
    c.JSON(http.StatusOK, gin.H{
        "agent_id": agentID,
        "link":     "https://voicedesk.app/call/" + agentID,
        "qr_url":   "https://api.qrserver.com/v1/create-qr-code/?data=https://voicedesk.app/call/" + agentID,
    })
}
