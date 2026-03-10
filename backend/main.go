package main

import (
	"log"

	"voicedesk-api/internal/delivery"
	"voicedesk-api/internal/delivery/handler"
	"voicedesk-api/internal/repository/postgres"
	"voicedesk-api/internal/usecase"
	"voicedesk-api/pkg/config"
	"voicedesk-api/pkg/database"
	livekitsvc "voicedesk-api/pkg/livekit"
)

func main() {
	cfg := config.Load()

	//! PostgreSQL
	db, err := database.NewPostgres(cfg)
	if err != nil {
		log.Fatalf("Erreur DB: %v", err)
	}
	defer db.Close()

	//! Repositories (PostgreSQL pur)
	userRepo  := postgres.NewUserRepo(db.Pool)
	agentRepo := postgres.NewAgentRepo(db.Pool)
	callRepo  := postgres.NewCallRepo(db.Pool)

	//! Services
	livekitSvc := livekitsvc.NewService(cfg.LiveKitKey, cfg.LiveKitSecret, cfg.LiveKitURL)

	//! Usecases
	authUC  := usecase.NewAuthUsecase(userRepo)
	companyUC := usecase.NewCompanyUsecase(userRepo)
	agentUC := usecase.NewAgentUsecase(agentRepo, userRepo)
	callUC  := usecase.NewCallUsecase(callRepo, agentRepo, livekitSvc)

	//! Handlers
	authH  := handler.NewAuthHandler(authUC)
    companyH := handler.NewCompanyHandler(authUC, companyUC)
	agentH := handler.NewAgentHandler(agentUC)
	callH  := handler.NewCallHandler(callUC)

	//! Router
	router := delivery.NewRouter(authH, companyH, agentH, callH, db.Pool)
	engine := router.Setup()

	log.Printf("VoiceDesk API → http://localhost:%s", cfg.Port)
	if err := engine.Run(":" + cfg.Port); err != nil {
		log.Fatalf("Erreur démarrage: %v", err)
	}
}
