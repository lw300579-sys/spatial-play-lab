create table if not exists public.waitlist_signups (
  email text primary key,
  source text not null default 'hub_footer',
  plan_interest text not null default 'free_ios',
  display_name text,
  recorded_at timestamptz not null default now()
);
