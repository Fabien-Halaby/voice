package delivery

import (
	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgxpool"
	"voicedesk-api/internal/delivery/handler"
	"voicedesk-api/internal/delivery/middleware"
)

type Router struct {
	authHandler    *handler.AuthHandler
	agentHandler   *handler.AgentHandler
	callHandler    *handler.CallHandler
	companyHandler *handler.CompanyHandler
	agendaHandler  *handler.AgendaHandler
	db             *pgxpool.Pool
}

func NewRouter(
	authH    *handler.AuthHandler,
	companyH *handler.CompanyHandler,
	agentH   *handler.AgentHandler,
	callH    *handler.CallHandler,
	agendaH  *handler.AgendaHandler,
	db       *pgxpool.Pool,
) *Router {
	return &Router{
		authHandler:    authH,
		agentHandler:   agentH,
		callHandler:    callH,
		companyHandler: companyH,
		agendaHandler:  agendaH,
		db:             db,
	}
}

func (r *Router) Setup() *gin.Engine {
	engine := gin.Default()

	engine.Use(cors.New(cors.Config{
		AllowOrigins: []string{"*"},
		AllowMethods: []string{"GET", "POST", "PUT", "DELETE", "OPTIONS"},
		AllowHeaders: []string{"Content-Type", "Authorization"},
	}))

	authMiddleware := middleware.NewAuthMiddleware(r.db)

	engine.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{"status": "ok", "service": "VoiceDesk API"})
	})

	api := engine.Group("/api/v1")

	//! Public
	api.POST("/auth/register", r.authHandler.Register)
	api.POST("/auth/login", r.authHandler.Login)
	api.GET("/agents/public", r.agentHandler.GetAll)
	api.GET("/agent/public/:slug", r.agentHandler.GetPublic)
	api.GET("/companies", r.companyHandler.GetAll)
	api.GET("/companies/:id", r.companyHandler.GetByID)

	//! Protégé
	protected := api.Group("/")
	protected.Use(authMiddleware.AuthRequired())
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
		protected.POST("/call/start-by-company", r.callHandler.StartByCompany)

		protected.GET("/analytics", r.callHandler.GetAnalytics)
		protected.GET("/notifications", r.callHandler.GetNotifications)
		protected.PUT("/notifications/:id/read", r.callHandler.MarkNotificationRead)

		protected.GET("/agenda", r.agendaHandler.Get)
		protected.PUT("/agenda", r.agendaHandler.Save)
		protected.GET("/appointments", r.agendaHandler.ListAppointments)
		protected.PUT("/appointments/:id/cancel", r.agendaHandler.CancelAppointment)
	}

	return engine
}