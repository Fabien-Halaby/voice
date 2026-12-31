export type UserRole = 'company' | 'client';

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
}

export interface Company {
  id: string;
  user_id: string;
  name: string;
  sector: string;
  description: string;
}

export interface Agent {
  id: string;
  company_id: string;
  name: string;
  voice_gender: 'male' | 'female';
  language: string;
  personality: 'friendly' | 'formal' | 'professional';
  greeting: string;
  farewell: string;
  knowledge_base: string;
  is_active: boolean;
  slug: string;
}

export interface AgentPublic {
  id: string;
  name: string;
  slug: string;
  language: string;
  personality: 'friendly' | 'formal' | 'professional';
  voice_gender: 'male' | 'female';
  company_id: string;
  company_name: string;
  company_description: string;
}

export interface AgentWithCompany extends Agent {
  company_name?: string;
  company_sector?: string;
}

export interface Call {
  id: string;
  channel?: 'voice' | 'chat';
  agent_id: string;
  client_id: string;
  company_id: string;
  duration_sec: number;
  transcript: string;
  summary: string;
  main_topic: string;
  sentiment: 'positive' | 'neutral' | 'negative';
  was_escalated: boolean;
  started_at: string;
  ended_at: string;
}

export interface StartCallResponse {
  call_id: string;
  room_name: string;
  token: string;
  livekit_url: string;
}

export interface Analytics {
  total_calls: number;
  resolved_by_ai: number;
  escalated: number;
  avg_duration: number;
}

export interface Notification {
  id: string;
  call_id?: string;
  type: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}
export interface BusinessHours {
  weekday: number;      // 0 = dimanche … 6 = samedi
  open_time: string;    // "HH:MM"
  close_time: string;   // "HH:MM"
}

export interface AgendaSettings {
  slot_minutes: number;
  timezone: string;
  hours: BusinessHours[];
}

export interface Appointment {
  id: string;
  call_id?: string;
  customer_name: string;
  customer_phone: string;
  reason?: string;
  starts_at: string;
  ends_at: string;
  local_start: string;  // "YYYY-MM-DD HH:MM", heure de l'entreprise
  status: 'booked' | 'cancelled';
}
