// Mêmes types que l'appli mobile (mobile/types/index.ts)
export interface User { id: string; email: string; full_name: string; role: 'company' | 'client' }
export interface AuthResponse { token: string; user: User }

export interface Call {
  id: string;
  channel?: 'voice' | 'chat';
  duration_sec: number;
  transcript?: string;
  summary?: string;
  main_topic?: string;
  sentiment?: 'positive' | 'neutral' | 'negative';
  was_escalated: boolean;
  started_at: string;
  ended_at: string;
}

export interface Analytics { total_calls: number; resolved_by_ai: number; escalated: number; avg_duration: number }

export interface Notification {
  id: string; call_id?: string; type: string; message: string; is_read: boolean; created_at: string;
}

export interface Agent {
  id: string; name: string; voice_gender: 'male' | 'female'; language: string;
  personality: 'friendly' | 'formal' | 'professional'; greeting: string; farewell: string;
  knowledge_base: string; is_active: boolean; slug: string;
}

export interface BusinessHours { weekday: number; open_time: string; close_time: string }
export interface AgendaSettings { slot_minutes: number; timezone: string; hours: BusinessHours[] }
export interface Appointment {
  id: string; call_id?: string; customer_name: string; customer_phone: string; reason?: string;
  starts_at: string; ends_at: string; local_start: string; status: 'booked' | 'cancelled';
}
