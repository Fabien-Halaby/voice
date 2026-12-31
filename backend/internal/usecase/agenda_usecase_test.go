package usecase

import (
	"testing"

	"voicedesk-api/internal/domain"
)

func TestValidateAgenda(t *testing.T) {
	ok := &domain.AgendaSettings{
		SlotMinutes: 30,
		Hours: []domain.BusinessHours{
			{Weekday: 1, OpenTime: "08:00", CloseTime: "17:30"},
			{Weekday: 6, OpenTime: "09:00", CloseTime: "12:00"},
		},
	}
	if err := ValidateAgenda(ok); err != nil {
		t.Fatalf("réglages valides refusés : %v", err)
	}
	if ok.Timezone != "Indian/Antananarivo" {
		t.Fatalf("fuseau par défaut attendu, obtenu %q", ok.Timezone)
	}

	bad := []domain.AgendaSettings{
		{SlotMinutes: 0},
		{SlotMinutes: 30, Timezone: "Mars/Olympus"},
		{SlotMinutes: 30, Hours: []domain.BusinessHours{{Weekday: 7, OpenTime: "08:00", CloseTime: "09:00"}}},
		{SlotMinutes: 30, Hours: []domain.BusinessHours{{Weekday: 1, OpenTime: "8h", CloseTime: "09:00"}}},
		{SlotMinutes: 30, Hours: []domain.BusinessHours{{Weekday: 1, OpenTime: "10:00", CloseTime: "09:00"}}},
		{SlotMinutes: 30, Hours: []domain.BusinessHours{
			{Weekday: 1, OpenTime: "08:00", CloseTime: "09:00"},
			{Weekday: 1, OpenTime: "10:00", CloseTime: "11:00"},
		}},
	}
	for i := range bad {
		if err := ValidateAgenda(&bad[i]); err == nil {
			t.Errorf("cas %d : réglages invalides acceptés", i)
		}
	}
}
