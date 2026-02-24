package routes

import (
    "github.com/gin-gonic/gin"
    "voicedesk-api/handlers"
    "voicedesk-api/middleware"
)

func Setup(r *gin.Engine) {
    r.GET("/health", func(c *gin.Context) {
        c.JSON(200, gin.H{"status": "ok", "service": "VoiceDesk API"})
    })

    api := r.Group("/api/v1")

    // Auth public
    api.POST("/auth/register", handlers.Register)
    api.POST("/auth/login", handlers.Login)

    // Agent public (pour client final)
    api.GET("/agent/public/:slug", handlers.GetPublicAgent)

    // Routes protégées
    protected := api.Group("/")
    protected.Use(middleware.AuthRequired())
    {
        // Agent
        protected.GET("/agent", handlers.GetAgent)
        protected.POST("/agent", handlers.CreateAgent)
        protected.PUT("/agent/:id", handlers.UpdateAgent)

        // Appels
        protected.POST("/call/start", handlers.StartCall)
        protected.POST("/call/end/:id", handlers.EndCall)
        protected.GET("/calls", handlers.GetCalls)
        protected.GET("/calls/:id", handlers.GetCallDetail)

        // Analytics
        protected.GET("/analytics", handlers.GetAnalytics)
        protected.GET("/notifications", handlers.GetNotifications)
        protected.PUT("/notifications/:id/read", handlers.MarkAsRead)
        protected.GET("/share/qrcode/:agentId", handlers.GetQRCode)
    }
}
