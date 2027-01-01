package usecase

import (
	"fmt"
	"time"
	"log"

	"github.com/google/uuid"
	"voicedesk-api/internal/domain"
	"voicedesk-api/internal/repository"
	livekitsvc "voicedesk-api/pkg/livekit"
)

type CallUsecase struct {
	callRepo    repository.CallRepository
	agentRepo   repository.AgentRepository
	livekitSvc  *livekitsvc.Service
}

func NewCallUsecase(
	callRepo repository.CallRepository,
	agentRepo repository.AgentRepository,
	livekitSvc *livekitsvc.Service,
) *CallUsecase {
	return &CallUsecase{
		callRepo:   callRepo,
		agentRepo:  agentRepo,
		livekitSvc: livekitSvc,
	}
}

type StartCallOutput struct {
	CallID     string
	RoomName   string
	Token      string
	LiveKitURL string
}

type EndCallInput struct {
	Transcript   string
	Summary      string
	MainTopic    string
	Sentiment    domain.Sentiment
	WasEscalated bool
}

func (u *CallUsecase) Start(agentID, clientID string) (*StartCallOutput, error) {
	return u.StartOnChannel(agentID, clientID, domain.ChannelVoice)
}

// StartOnChannel démarre un appel vocal (« voice ») ou une discussion écrite
// (« chat »). Les deux passent par une room LiveKit et le même agent.
func (u *CallUsecase) StartOnChannel(agentID, clientID, channel string) (*StartCallOutput, error) {
	if channel != domain.ChannelChat {
		channel = domain.ChannelVoice
	}
	agent, err := u.agentRepo.FindByID(agentID)
	if err != nil {
		return nil, domain.ErrNotFound
	}
	if !agent.IsActive {
		return nil, domain.ErrNotFound
	}

	prefix := "call"
	if channel == domain.ChannelChat {
		prefix = "chat"
	}
	roomName := fmt.Sprintf("%s-%s", prefix, uuid.New().String())

	if err := u.livekitSvc.CreateRoom(roomName); err != nil {
		log.Printf("CreateRoom %s: %v", roomName, err)
		return nil, domain.ErrInternal
	}

	token, err := u.livekitSvc.GenerateToken(roomName, clientID)
	if err != nil {
		log.Printf("GenerateToken %s: %v", roomName, err)
		return nil, domain.ErrInternal
	}

	call := &domain.Call{
		ID:          uuid.New().String(),
		AgentID:     agentID,
		ClientID:    clientID,
		CompanyID:   agent.CompanyID,
		LiveKitRoom: roomName,
		StartedAt:   time.Now(),
		Channel:     channel,
	}

	created, err := u.callRepo.Create(call)
	if err != nil {
		log.Printf("Create call: %v", err)
		return nil, domain.ErrInternal
	}

	return &StartCallOutput{
		CallID:     created.ID,
		RoomName:   roomName,
		Token:      token,
		LiveKitURL: u.livekitSvc.URL(),
	}, nil
}

// CanAccess indique si l'utilisateur connecté a le droit de voir ou de terminer
// cet appel : le client qui a appelé, ou l'entreprise appelée.
func CanAccess(call *domain.Call, userID, role, companyID string) bool {
	if role == "company" {
		return companyID != "" && call.CompanyID == companyID
	}
	return userID != "" && call.ClientID == userID
}

func (u *CallUsecase) End(callID, userID, role, companyID string, input EndCallInput) (*domain.Call, error) {
	call, err := u.callRepo.FindByID(callID)
	if err != nil {
		log.Printf("FindByID error: %v", err)
		return nil, domain.ErrNotFound
	}
	if !CanAccess(call, userID, role, companyID) {
		return nil, domain.ErrUnauthorized
	}

	switch input.Sentiment {
	case "", domain.SentimentPositive, domain.SentimentNeutral, domain.SentimentNegative:
	default:
		input.Sentiment = ""
	}

	endedAt := time.Now()
	duration := int(endedAt.Sub(call.StartedAt).Seconds())
	if duration < 0 {
		duration = 0
	}

	// Le dépôt ne remplace pas ce que l'agent vocal a déjà enregistré
	// (transcription, résumé, escalade) par des valeurs vides.
	call.EndedAt      = endedAt
	call.DurationSec  = duration
	call.Transcript   = input.Transcript
	call.Summary      = input.Summary
	call.MainTopic    = input.MainTopic
	call.Sentiment    = input.Sentiment
	call.WasEscalated = input.WasEscalated

	result, err := u.callRepo.Update(call)
	if err != nil {
		log.Printf("Update error for call %s: %v", callID, err)
		return nil, err
	}
	return result, nil
}

func (u *CallUsecase) GetByCompany(companyID string) ([]domain.Call, error) {
	return u.callRepo.FindByCompanyID(companyID, 50)
}

func (u *CallUsecase) GetByClient(clientID string) ([]domain.Call, error) {
	return u.callRepo.FindByClientID(clientID, 50)
}

func (u *CallUsecase) GetByID(id, userID, role, companyID string) (*domain.Call, error) {
	call, err := u.callRepo.FindByID(id)
	if err != nil {
		return nil, err
	}
	if !CanAccess(call, userID, role, companyID) {
		return nil, domain.ErrUnauthorized
	}
	return call, nil
}

func (u *CallUsecase) GetAnalytics(companyID string) (*domain.AnalyticsDaily, error) {
	return u.callRepo.GetAnalytics(companyID)
}

func (u *CallUsecase) GetNotifications(companyID string) ([]domain.Notification, error) {
	return u.callRepo.FindNotificationsByCompany(companyID)
}

func (u *CallUsecase) MarkNotificationRead(id, companyID string) error {
	if companyID == "" {
		return domain.ErrUnauthorized
	}
	return u.callRepo.MarkNotificationRead(id, companyID)
}

func (u *CallUsecase) StartByCompany(companyID, clientID, channel string) (*StartCallOutput, error) {
	agent, err := u.agentRepo.FindByCompanyID(companyID)
	if err != nil {
		return nil, domain.ErrNotFound
	}
	return u.StartOnChannel(agent.ID, clientID, channel)
}