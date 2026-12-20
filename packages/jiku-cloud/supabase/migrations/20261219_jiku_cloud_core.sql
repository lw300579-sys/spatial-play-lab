-- ============================================================================
-- JIKU CLOUD CORE — Shared Cohort Retention, Daily Seeded Leaderboards,
-- Cross-Sport Movement Passports, Revenge Challenges & Web Push Alerts
-- ============================================================================
-- Privacy invariant: zero cookies, zero IP addresses, zero raw camera frames.
-- All identifiers are anonymous client-generated UUIDs or opt-in passport IDs.

create extension if not exists pgcrypto;

-- 1. Cohort Retention & A/B Experiment Events (Mechanisms 01, 13, 14)
create table if not exists public.cohort_events (
  id uuid primary key default gen_random_uuid(),
  app_id text not null check (char_length(app_id) between 2 and 48),
  event_name text not null check (char_length(event_name) between 2 and 64),
  anon_id text not null check (char_length(anon_id) between 2 and 80),
  first_seen_day date not null,
  event_day date not null default current_date,
  days_since_install integer not null check (days_since_install >= 0),
  retention_bucket text not null check (
    retention_bucket in ('d0', 'd1', 'd2_3', 'd4_7', 'd8_14', 'd15_30', 'd31_plus')
  ),
  session_count integer not null default 0 check (session_count >= 0),
  core_action_count integer not null default 0 check (core_action_count >= 0),
  repeat_core_user boolean not null default false,
  experiment_key text,
  experiment_arm text,
  props jsonb not null default '{}'::jsonb,
  recorded_at timestamptz not null default now()
);

create index if not exists idx_cohort_events_app_day
  on public.cohort_events (app_id, first_seen_day, days_since_install);
create index if not exists idx_cohort_events_experiment
  on public.cohort_events (experiment_key, experiment_arm)
  where experiment_key is not null;

-- 2. Real Daily Seeded Leaderboards (Mechanism 08 — Zero Fake NPCs)
create table if not exists public.daily_leaderboard_entries (
  id uuid primary key default gen_random_uuid(),
  app_id text not null check (app_id in ('boxing', 'tennis', 'baseball', 'fitness', 'slicer', 'orbitap', 'asl', 'form')),
  date_key date not null,
  anon_id text not null check (char_length(anon_id) between 2 and 80),
  display_name text not null check (char_length(display_name) between 1 and 24),
  score integer not null check (score >= 0 and score <= 1000000),
  metric_label text not null check (char_length(metric_label) between 1 and 36),
  verified_seed boolean not null default true,
  submitted_at timestamptz not null default now(),
  unique (app_id, date_key, anon_id)
);

create index if not exists idx_daily_lb_rank
  on public.daily_leaderboard_entries (app_id, date_key, score desc);

-- 3. Unified Cross-Sport Jiku Movement Passport (Mechanism 10)
create table if not exists public.jiku_passports (
  passport_id text primary key check (char_length(passport_id) between 4 and 80),
  display_name text not null default 'Athlete',
  current_streak integer not null default 0,
  best_streak integer not null default 0,
  grace_shields integer not null default 1,
  triathlon_rings_closed integer not null default 0,
  athlete_index integer not null default 0 check (athlete_index between 0 and 99),
  pro_unlocked boolean not null default false,
  state_json jsonb not null,
  updated_at timestamptz not null default now()
);

-- 4. Two-Sided Async Revenge Challenges (Mechanism 08)
create table if not exists public.revenge_challenges (
  id uuid primary key default gen_random_uuid(),
  app_id text not null,
  date_key date not null,
  challenger_anon_id text not null,
  challenger_name text not null,
  target_score integer not null check (target_score >= 0),
  metric_label text not null,
  defender_anon_id text,
  defender_score integer,
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);

-- 5. Web Push Subscriptions for Daily Drops, Streak Shields & Revenge Alerts (Mechanism 04)
create table if not exists public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  anon_id text not null,
  app_id text not null default 'jiku-sports',
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  preferred_hour integer not null default 18 check (preferred_hour between 0 and 23),
  enabled boolean not null default true,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- Retention & Experiment Analytics Views (Read by Portfolio /evidence Ledger)
-- ============================================================================

create or replace view public.v_cohort_retention_daily as
select
  app_id,
  first_seen_day,
  count(distinct anon_id) as cohort_size,
  count(distinct anon_id) filter (where core_action_count >= 1) as activated_users,
  count(distinct anon_id) filter (where repeat_core_user) as repeat_core_users,
  count(distinct anon_id) filter (where days_since_install = 1) as d1_users,
  count(distinct anon_id) filter (where days_since_install between 2 and 7) as d7_window_users,
  count(distinct anon_id) filter (where days_since_install between 8 and 14) as d14_window_users,
  count(distinct anon_id) filter (where days_since_install between 15 and 30) as d30_window_users
from public.cohort_events
group by app_id, first_seen_day
order by first_seen_day desc;

create or replace view public.v_experiment_lifts as
select
  app_id,
  experiment_key,
  experiment_arm,
  count(distinct anon_id) as users,
  count(distinct anon_id) filter (where core_action_count >= 1) as activated,
  count(distinct anon_id) filter (where repeat_core_user) as repeat_core,
  round(
    100.0 * count(distinct anon_id) filter (where repeat_core_user)
    / nullif(count(distinct anon_id), 0),
    2
  ) as repeat_core_pct
from public.cohort_events
where experiment_key is not null and experiment_arm is not null
group by app_id, experiment_key, experiment_arm;

-- Row Level Security: Edge Functions use service_role; direct anon access is read-limited.
alter table public.cohort_events enable row level security;
alter table public.daily_leaderboard_entries enable row level security;
alter table public.jiku_passports enable row level security;
alter table public.revenge_challenges enable row level security;
alter table public.push_subscriptions enable row level security;

create policy "Public read daily leaderboard"
  on public.daily_leaderboard_entries for select
  using (true);

create policy "Public read revenge challenges"
  on public.revenge_challenges for select
  using (true);
