-- Permanent opt-in iOS App Store & Weekly Drop email waitlist for Jiku Sports.
-- Written exclusively by /api/waitlist using service_role; zero public anon read.
create table if not exists public.waitlist_signups (
  email text primary key check (char_length(email) between 5 and 120),
  source text not null default 'hub_footer' check (source in ('hub_footer', 'pro_card', 'portfolio', 'other')),
  plan_interest text not null default 'free_ios' check (plan_interest in ('free_ios', 'annual', 'monthly')),
  display_name text,
  recorded_at timestamptz not null default now()
);

create index if not exists idx_waitlist_signups_recorded_at
  on public.waitlist_signups (recorded_at desc);

alter table public.waitlist_signups enable row level security;
