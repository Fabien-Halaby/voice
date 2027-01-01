import type {
  AgendaSettings, Agent, Analytics, Appointment, AuthResponse, Call, Notification,
} from './types';

const API_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080').replace(/\/$/, '');
const TOKEN_KEY = 'voicedesk_token';
const USER_KEY = 'voicedesk_user';

export const session = {
  token: () => (typeof window === 'undefined' ? null : localStorage.getItem(TOKEN_KEY)),
  user: () => {
    if (typeof window === 'undefined') return null;
    const raw = localStorage.getItem(USER_KEY);
    try { return raw ? JSON.parse(raw) as AuthResponse['user'] : null; } catch { return null; }
  },
  save: (auth: AuthResponse) => {
    localStorage.setItem(TOKEN_KEY, auth.token);
    localStorage.setItem(USER_KEY, JSON.stringify(auth.user));
  },
  clear: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },
};

export class ApiError extends Error {
  constructor(message: string, public status: number) { super(message); }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = session.token();
  if (token) headers.Authorization = `Bearer ${token}`;

  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/v1${path}`, { ...init, headers: { ...headers, ...init.headers } });
  } catch {
    throw new ApiError('Serveur injoignable. Vérifiez que l’API est lancée.', 0);
  }
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401) session.clear();
    throw new ApiError(body?.error || `Erreur ${res.status}`, res.status);
  }
  return body as T;
}

const json = (data: unknown) => JSON.stringify(data);

export const api = {
  login: (email: string, password: string) =>
    request<AuthResponse>('/auth/login', { method: 'POST', body: json({ email, password }) }),

  analytics: () => request<Analytics>('/analytics'),
  notifications: () => request<{ notifications: Notification[] }>('/notifications'),
  markRead: (id: string) => request<unknown>(`/notifications/${id}/read`, { method: 'PUT' }),

  calls: () => request<{ calls: Call[]; total: number }>('/calls'),
  call: (id: string) => request<Call>(`/calls/${id}`),

  agent: () => request<Agent>('/agent'),
  createAgent: (data: Partial<Agent>) => request<Agent>('/agent', { method: 'POST', body: json(data) }),
  updateAgent: (id: string, data: Partial<Agent>) =>
    request<Agent>(`/agent/${id}`, { method: 'PUT', body: json(data) }),

  agenda: () => request<AgendaSettings>('/agenda'),
  saveAgenda: (s: AgendaSettings) => request<AgendaSettings>('/agenda', { method: 'PUT', body: json(s) }),
  appointments: () => request<{ appointments: Appointment[] }>('/appointments'),
  cancelAppointment: (id: string) => request<unknown>(`/appointments/${id}/cancel`, { method: 'PUT' }),
};
