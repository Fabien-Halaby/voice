package livekit

import (
	"context"
	"os"
	"time"

	"github.com/livekit/protocol/auth"
	"github.com/livekit/protocol/livekit"
	lksdk "github.com/livekit/server-sdk-go/v2"
)

type Service struct {
	apiKey    string
	apiSecret string
	url       string
	roomClient *lksdk.RoomServiceClient
}

func NewService(apiKey, apiSecret, url string) *Service {
	roomClient := lksdk.NewRoomServiceClient(url, apiKey, apiSecret)
	return &Service{
		apiKey:     apiKey,
		apiSecret:  apiSecret,
		url:        url,
		roomClient: roomClient,
	}
}

func (s *Service) CreateRoom(roomName string) error {
	_, err := s.roomClient.CreateRoom(context.Background(), &livekit.CreateRoomRequest{
		Name:            roomName,
		EmptyTimeout:    300,
		MaxParticipants: 10,
	})
	return err
}

func (s *Service) DeleteRoom(roomName string) error {
	_, err := s.roomClient.DeleteRoom(context.Background(), &livekit.DeleteRoomRequest{
		Room: roomName,
	})
	return err
}

func (s *Service) GenerateToken(roomName, userID string) (string, error) {
	at := auth.NewAccessToken(s.apiKey, s.apiSecret)
	
	canSubscribe := true
    canPublish := true
    canPublishData := true
	grant := &auth.VideoGrant{
        RoomJoin:       true,
        Room:           roomName,
        CanSubscribe:   &canSubscribe,
        CanPublish:     &canPublish,
        CanPublishData: &canPublishData,
    }
	at.SetVideoGrant(grant).
		SetIdentity(userID).
		SetValidFor(2 * time.Hour)

	return at.ToJWT()
}

func (s *Service) GenerateAgentToken(roomName string) (string, error) {
	at := auth.NewAccessToken(s.apiKey, s.apiSecret)
	grant := &auth.VideoGrant{
		RoomJoin:   true,
		Room:       roomName,
		RoomCreate: true,
	}
	at.SetVideoGrant(grant).
		SetIdentity("voicedesk-agent").
		SetValidFor(2 * time.Hour)

	return at.ToJWT()
}

func (s *Service) URL() string {
	if s.url != "" {
		return s.url
	}
	return os.Getenv("LIVEKIT_URL")
}