package delivery

import (
	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"voicedesk-api/internal/delivery/handler"
	"voicedesk-api/internal/delivery/middleware"
)

type Router struct {
	authHandler *handler.AuthHandler
	companyHandler *handler.CompanyHandler
	agentHandler *handler.AgentHandler
	callHandler  *handler.CallHandler
}

func NewRouter(
	authH *handler.AuthHandler,
	companyH *handler.CompanyHandler,
	agentH *handler.AgentHandler,
	callH *handler.CallHandler,
) *Router {
	return &Router{
		authHandler:  authH,
		companyHandler: companyH,
		agentHandler: agentH,
		callHandler:  callH,
	}
}

func (r *Router) Setup() *gin.Engine {
	engine := gin.Default()

	engine.Use(cors.New(cors.Config{
		AllowOrigins: []string{"*"},
		AllowMethods: []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders: []string{"Content-Type", "Authorization"},
	}))

	engine.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok", "service": "VoiceDesk API"})
	})

	api := engine.Group("/api/v1")

	// Public
	api.POST("/auth/register", r.authHandler.Register)
	api.POST("/auth/login", r.authHandler.Login)
	api.GET("/agent/public/:slug", r.agentHandler.GetPublic)

	// Protégé
	protected := api.Group("/")
	protected.Use(middleware.AuthRequired())
	{
		protected.POST("/company/setup", r.companyHandler.Setup)
		protected.GET("/company/me", r.companyHandler.Get)

		protected.GET("/agent", r.agentHandler.Get)
		protected.POST("/agent", r.agentHandler.Create)
		protected.PUT("/agent/:id", r.agentHandler.Update)

		protected.POST("/call/start", r.callHandler.Start)
		protected.POST("/call/end/:id", r.callHandler.End)
		protected.GET("/calls", r.callHandler.GetHistory)
		protected.GET("/calls/:id", r.callHandler.GetDetail)

		protected.GET("/analytics", r.callHandler.GetAnalytics)
		protected.GET("/notifications", r.callHandler.GetNotifications)
		protected.PUT("/notifications/:id/read", r.callHandler.MarkNotificationRead)
	}

	return engine
}
