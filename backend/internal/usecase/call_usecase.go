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
	agent, err := u.agentRepo.FindByID(agentID)
	if err != nil {
		return nil, domain.ErrNotFound
	}

	roomName := fmt.Sprintf("call-%s", uuid.New().String())

	if err := u.livekitSvc.CreateRoom(roomName); err != nil {
		return nil, domain.ErrInternal
	}

	token, err := u.livekitSvc.GenerateToken(roomName, clientID)
	if err != nil {
		return nil, domain.ErrInternal
	}

	call := &domain.Call{
		ID:          uuid.New().String(),
		AgentID:     agentID,
		ClientID:    clientID,
		CompanyID:   agent.CompanyID,
		LiveKitRoom: roomName,
		StartedAt:   time.Now(),
	}

	created, err := u.callRepo.Create(call)
	if err != nil {
		return nil, domain.ErrInternal
	}

	return &StartCallOutput{
		CallID:     created.ID,
		RoomName:   roomName,
		Token:      token,
		LiveKitURL: u.livekitSvc.URL(),
	}, nil
}

func (u *CallUsecase) End(callID string, input EndCallInput) (*domain.Call, error) {
    call, err := u.callRepo.FindByID(callID)
    if err != nil {
        log.Printf("FindByID error: %v", err)
        return nil, domain.ErrNotFound
    }

	// if call.LiveKitRoom != "" {
    //     if delErr := u.livekitSvc.DeleteRoom(call.LiveKitRoom); delErr != nil {
    //         log.Printf("Warning: DeleteRoom %s: %v", call.LiveKitRoom, delErr)
    //     }
    // }

    call.EndedAt     = time.Now()
    call.DurationSec = int(call.EndedAt.Sub(call.StartedAt).Seconds())
    call.Transcript  = input.Transcript
    call.Summary     = input.Summary
    call.MainTopic   = input.MainTopic
    call.Sentiment   = input.Sentiment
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

func (u *CallUsecase) GetByID(id string) (*domain.Call, error) {
	return u.callRepo.FindByID(id)
}

func (u *CallUsecase) GetAnalytics(companyID string) (*domain.AnalyticsDaily, error) {
	return u.callRepo.GetAnalytics(companyID)
}

func (u *CallUsecase) GetNotifications(companyID string) ([]domain.Notification, error) {
	return u.callRepo.FindNotificationsByCompany(companyID)
}

func (u *CallUsecase) MarkNotificationRead(id string) error {
	return u.callRepo.MarkNotificationRead(id)
}

func (u *CallUsecase) StartByCompany(companyID, clientID string) (*StartCallOutput, error) {
	agent, err := u.agentRepo.FindByCompanyID(companyID)
	if err != nil {
		return nil, domain.ErrNotFound
	}
	return u.Start(agent.ID, clientID)
}