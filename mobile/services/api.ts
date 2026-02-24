import axios from 'axios'
import AsyncStorage from '@react-native-async-storage/async-storage'

const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8080'

const api = axios.create({
  baseURL: `${API_URL}/api/v1`,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' }
})

// Ajouter le token automatiquement
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Auth
export const authAPI = {
  register: (data: { email: string; password: string; full_name: string; role: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    api.post('/auth/login', data),
}

// Agent
export const agentAPI = {
  get: () => api.get('/agent'),
  create: (data: any) => api.post('/agent', data),
  update: (id: string, data: any) => api.put(`/agent/${id}`, data),
  getPublic: (slug: string) => api.get(`/agent/public/${slug}`),
}

// Appels
export const callAPI = {
  start: (agentId: string) => api.post('/call/start', { agent_id: agentId }),
  end: (callId: string) => api.post(`/call/end/${callId}`),
  getAll: () => api.get('/calls'),
  getDetail: (id: string) => api.get(`/calls/${id}`),
}

// Analytics
export const analyticsAPI = {
  getDashboard: () => api.get('/analytics'),
  getNotifications: () => api.get('/notifications'),
}

export default api
