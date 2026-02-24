-- Activer UUID
create extension if not exists "uuid-ossp";

-- Users
create table users (
  id uuid primary key default uuid_generate_v4(),
  email text unique not null,
  full_name text,
  role text check (role in ('company', 'client')),
  avatar_url text,
  created_at timestamp default now()
);

-- Companies
create table companies (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references users(id) on delete cascade,
  name text not null,
  sector text,
  logo_url text,
  description text,
  created_at timestamp default now()
);

-- Agents
create table agents (
  id uuid primary key default uuid_generate_v4(),
  company_id uuid references companies(id) on delete cascade,
  name text not null,
  voice_gender text default 'female',
  language text default 'fr',
  personality text default 'friendly',
  greeting text,
  farewell text,
  knowledge_base text,
  is_active boolean default true,
  slug text unique,
  created_at timestamp default now()
);

-- Calls
create table calls (
  id uuid primary key default uuid_generate_v4(),
  agent_id uuid references agents(id),
  client_id uuid references users(id),
  company_id uuid references companies(id),
  livekit_room text,
  duration_sec integer,
  transcript text,
  summary text,
  main_topic text,
  sentiment text check (sentiment in ('positive', 'neutral', 'negative')),
  was_escalated boolean default false,
  started_at timestamp,
  ended_at timestamp,
  created_at timestamp default now()
);

-- Analytics
create table analytics_daily (
  id uuid primary key default uuid_generate_v4(),
  company_id uuid references companies(id),
  date date,
  total_calls integer default 0,
  resolved_by_ai integer default 0,
  escalated integer default 0,
  avg_duration integer default 0,
  top_questions jsonb,
  unique(company_id, date)
);

-- Notifications
create table notifications (
  id uuid primary key default uuid_generate_v4(),
  company_id uuid references companies(id),
  call_id uuid references calls(id),
  type text,
  message text,
  is_read boolean default false,
  created_at timestamp default now()
);

-- RLS activé
alter table users enable row level security;
alter table companies enable row level security;
alter table agents enable row level security;
alter table calls enable row level security;
alter table analytics_daily enable row level security;
alter table notifications enable row level security;

-- Policies permissives pour le MVP
create policy "allow_all" on users for all using (true) with check (true);
create policy "allow_all" on companies for all using (true) with check (true);
create policy "allow_all" on agents for all using (true) with check (true);
create policy "allow_all" on calls for all using (true) with check (true);
create policy "allow_all" on analytics_daily for all using (true) with check (true);
create policy "allow_all" on notifications for all using (true) with check (true);