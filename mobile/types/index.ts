export interface User {
  id: string
  email: string
  full_name: string
  role: 'company' | 'client'
  avatar_url?: string
}

export interface Agent {
  id: string
  name: string
  voice_gender: 'male' | 'female'
  language: string
  personality: string
  greeting: string
  knowledge_base: string
  is_active: boolean
  slug: string
}

export interface Call {
  id: string
  agent_id: string
  client_id: string
  duration_sec: number
  transcript: string
  summary: string
  main_topic: string
  sentiment: 'positive' | 'neutral' | 'negative'
  was_escalated: boolean
  started_at: string
  ended_at: string
}

export interface Analytics {
  today: {
    total_calls: number
    resolved_by_ai: number
    escalated: number
    avg_duration: number
  }
  top_questions: string[]
  savings: number
}
