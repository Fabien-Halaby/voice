package usecase

import (
	"fmt"
	"regexp"
	"time"
	_ "time/tzdata" // fuseaux horaires inclus dans le binaire

	"voicedesk-api/internal/domain"
	"voicedesk-api/internal/repository"
)

var hhmm = regexp.MustCompile(`^([01][0-9]|2[0-3]):[0-5][0-9]$`)

type AgendaUsecase struct {
	repo repository.AgendaRepository
}

func NewAgendaUsecase(repo repository.AgendaRepository) *AgendaUsecase {
	return &AgendaUsecase{repo: repo}
}

// ValidateAgenda vérifie les réglages envoyés par l'appli.
func ValidateAgenda(s *domain.AgendaSettings) error {
	if s.SlotMinutes < 5 || s.SlotMinutes > 240 {
		return fmt.Errorf("la durée d'un rendez-vous doit être entre 5 et 240 minutes")
	}
	if s.Timezone == "" {
		s.Timezone = "Indian/Antananarivo"
	}
	if _, err := time.LoadLocation(s.Timezone); err != nil {
		return fmt.Errorf("fuseau horaire inconnu : %s", s.Timezone)
	}
	seen := map[int]bool{}
	for _, h := range s.Hours {
		if h.Weekday < 0 || h.Weekday > 6 {
			return fmt.Errorf("jour invalide : %d", h.Weekday)
		}
		if seen[h.Weekday] {
			return fmt.Errorf("une seule plage par jour")
		}
		seen[h.Weekday] = true
		if !hhmm.MatchString(h.OpenTime) || !hhmm.MatchString(h.CloseTime) {
			return fmt.Errorf("les heures doivent être au format HH:MM")
		}
		if h.CloseTime <= h.OpenTime {
			return fmt.Errorf("l'heure de fermeture doit être après l'heure d'ouverture")
		}
	}
	return nil
}

func (u *AgendaUsecase) GetSettings(companyID string) (*domain.AgendaSettings, error) {
	if companyID == "" {
		return nil, domain.ErrUnauthorized
	}
	return u.repo.GetSettings(companyID)
}

func (u *AgendaUsecase) SaveSettings(companyID string, s *domain.AgendaSettings) (*domain.AgendaSettings, error) {
	if companyID == "" {
		return nil, domain.ErrUnauthorized
	}
	if err := ValidateAgenda(s); err != nil {
		return nil, fmt.Errorf("%w: %s", domain.ErrInvalidInput, err.Error())
	}
	if err := u.repo.SaveSettings(companyID, s); err != nil {
		return nil, err
	}
	return u.repo.GetSettings(companyID)
}

func (u *AgendaUsecase) ListUpcoming(companyID string) ([]domain.Appointment, error) {
	if companyID == "" {
		return nil, domain.ErrUnauthorized
	}
	return u.repo.ListUpcoming(companyID, 100)
}

func (u *AgendaUsecase) Cancel(id, companyID string) error {
	if companyID == "" {
		return domain.ErrUnauthorized
	}
	return u.repo.Cancel(id, companyID)
}
