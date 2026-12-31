package domain

import "time"

// BusinessHours : une plage d'ouverture pour un jour de la semaine.
// Weekday : 0 = dimanche … 6 = samedi. Heures au format "HH:MM".
type BusinessHours struct {
	Weekday   int    `json:"weekday"`
	OpenTime  string `json:"open_time"`
	CloseTime string `json:"close_time"`
}

type AgendaSettings struct {
	SlotMinutes int             `json:"slot_minutes"`
	Timezone    string          `json:"timezone"`
	Hours       []BusinessHours `json:"hours"`
}

const (
	AppointmentBooked    = "booked"
	AppointmentCancelled = "cancelled"
)

type Appointment struct {
	ID            string    `json:"id"`
	CompanyID     string    `json:"company_id"`
	CallID        string    `json:"call_id,omitempty"`
	CustomerName  string    `json:"customer_name"`
	CustomerPhone string    `json:"customer_phone"`
	Reason        string    `json:"reason,omitempty"`
	StartsAt      time.Time `json:"starts_at"`
	EndsAt        time.Time `json:"ends_at"`
	LocalStart    string    `json:"local_start"`
	Status        string    `json:"status"`
}
