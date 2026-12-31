-- Agenda et prise de rendez-vous par l'agent vocal.
-- À exécuter une fois, après 001-init.sql (Supabase Studio > SQL, ou psql).

create extension if not exists btree_gist;

-- Réglages de l'agenda, par entreprise
alter table companies add column if not exists slot_minutes integer not null default 30
  check (slot_minutes between 5 and 240);
alter table companies add column if not exists timezone text not null default 'Indian/Antananarivo';

-- Horaires d'ouverture : une plage par jour.
-- weekday suit la convention de PostgreSQL et de JavaScript : 0 = dimanche … 6 = samedi.
create table if not exists business_hours (
  id uuid primary key default uuid_generate_v4(),
  company_id uuid not null references companies(id) on delete cascade,
  weekday smallint not null check (weekday between 0 and 6),
  open_time time not null,
  close_time time not null,
  check (close_time > open_time),
  unique (company_id, weekday)
);

-- Rendez-vous pris pendant les appels
create table if not exists appointments (
  id uuid primary key default uuid_generate_v4(),
  company_id uuid not null references companies(id) on delete cascade,
  call_id uuid references calls(id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  reason text,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'booked' check (status in ('booked', 'cancelled')),
  created_at timestamptz default now(),
  check (ends_at > starts_at),
  -- Deux rendez-vous actifs d'une même entreprise ne peuvent pas se chevaucher.
  exclude using gist (
    company_id with =,
    tstzrange(starts_at, ends_at) with &&
  ) where (status = 'booked')
);

create index if not exists appointments_company_start on appointments (company_id, starts_at);

-- RLS activé sans règle publique : seuls le serveur Go et l'agent (connexion
-- PostgreSQL directe) lisent et écrivent ces tables.
alter table business_hours enable row level security;
alter table appointments enable row level security;
