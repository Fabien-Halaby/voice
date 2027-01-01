import axios, { AxiosInstance, AxiosError } from 'axios';
import { API_URL } from '../constants';
import { storage } from './storage';
import {
  AuthResponse, User, Company, Agent, Call,
  StartCallResponse, Analytics, Notification,
  AgentPublic, AgendaSettings, Appointment,
} from '../types';

const api: AxiosInstance = axios.create({
  baseURL: `${API_URL}/api/v1`,
  timeout: 60000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(async (config) => {
  const token = await storage.getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ error: string }>) => {
    const message = error.response?.data?.error || 'Erreur réseau';
    return Promise.reject(new Error(message));
  }
);

// ── Auth ──────────────────────────────────────────────
export const authAPI = {
  async register(email: string, password: string, fullName: string, role: 'company' | 'client'): Promise<AuthResponse> {
    const res = await api.post('/auth/register', { email, password, full_name: fullName, role });
    return res.data;
  },
  async login(email: string, password: string): Promise<AuthResponse> {
    const res = await api.post('/auth/login', { email, password });
    return res.data;
  },
};

// ── Company ───────────────────────────────────────────
export const companyAPI = {
  async setup(name: string, sector: string, description: string): Promise<Company> {
    const res = await api.post('/company/setup', { name, sector, description });
    return res.data;
  },
  async getMe(): Promise<Company> {
    const res = await api.get('/company/me');
    return res.data;
  },
  async getAll(): Promise<{ companies: Company[] }> {
    const res = await api.get('/companies');
    return res.data;
  },
  async getById(id: string): Promise<Company> {
    const res = await api.get(`/companies/${id}`);
    return res.data;
  },
};

// ── Agent ─────────────────────────────────────────────
export const agentAPI = {
  async get(): Promise<Agent> {
    const res = await api.get('/agent');
    return res.data;
  },
  async create(data: Partial<Agent>): Promise<Agent> {
    const res = await api.post('/agent', data);
    return res.data;
  },
  async update(id: string, data: Partial<Agent>): Promise<Agent> {
    const res = await api.put(`/agent/${id}`, data);
    return res.data;
  },
  async getPublic(slug: string): Promise<Partial<Agent>> {
    const res = await api.get(`/agent/public/${slug}`);
    return res.data;
  },
  async getAllPublic(): Promise<{ agents: AgentPublic[] }> {
    const res = await api.get('/agents/public');
    return res.data;
  },
};

// ── Calls ─────────────────────────────────────────────
export const callAPI = {
  async start(agentId: string): Promise<StartCallResponse> {
    const res = await api.post('/call/start', { agent_id: agentId });
    return res.data;
  },
  async startByCompany(companyID: string, channel: 'voice' | 'chat' = 'voice'): Promise<StartCallResponse> {
    const res = await api.post('/call/start-by-company', { company_id: companyID, channel });
    return res.data;
  },
  async end(callId: string, data?: {
    transcript?: string;
    summary?: string;
    sentiment?: string;
    was_escalated?: boolean;
  }): Promise<Call> {
    const res = await api.post(`/call/end/${callId}`, data || {});
    return res.data;
  },
  async getHistory(): Promise<{ calls: Call[]; total: number }> {
    const res = await api.get('/calls');
    return res.data;
  },
  async getDetail(id: string): Promise<Call> {
    const res = await api.get(`/calls/${id}`);
    return res.data;
  },
};

// ── Analytics ─────────────────────────────────────────
export const analyticsAPI = {
  async get(): Promise<Analytics> {
    const res = await api.get('/analytics');
    return res.data;
  },
};

// ── Notifications ─────────────────────────────────────
export const notificationsAPI = {
  async get(): Promise<{ notifications: Notification[] }> {
    const res = await api.get('/notifications');
    return res.data;
  },
  async markRead(id: string): Promise<void> {
    await api.put(`/notifications/${id}/read`);
  },
};

// ── Agenda ────────────────────────────────────────────
export const agendaAPI = {
  async get(): Promise<AgendaSettings> {
    const res = await api.get('/agenda');
    return res.data;
  },
  async save(settings: AgendaSettings): Promise<AgendaSettings> {
    const res = await api.put('/agenda', settings);
    return res.data;
  },
  async appointments(): Promise<{ appointments: Appointment[] }> {
    const res = await api.get('/appointments');
    return res.data;
  },
  async cancel(id: string): Promise<void> {
    await api.put(`/appointments/${id}/cancel`);
  },
};
