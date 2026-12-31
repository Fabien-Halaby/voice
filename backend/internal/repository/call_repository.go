package repository

import "voicedesk-api/internal/domain"

type CallRepository interface {
	Create(call *domain.Call) (*domain.Call, error)
	Update(call *domain.Call) (*domain.Call, error)
	FindByID(id string) (*domain.Call, error)
	FindByCompanyID(companyID string, limit int) ([]domain.Call, error)
	FindByClientID(clientID string, limit int) ([]domain.Call, error)
	GetAnalytics(companyID string) (*domain.AnalyticsDaily, error)
	CreateNotification(n *domain.Notification) error
	FindNotificationsByCompany(companyID string) ([]domain.Notification, error)
	MarkNotificationRead(id, companyID string) error
}
