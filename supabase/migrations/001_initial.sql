-- Users are handled by Supabase Auth (auth.users)

create table public.profiles (
  id uuid references auth.users(id) primary key,
  email text not null,
  plan text not null default 'free',          -- 'free' | 'pro' | 'team'
  stripe_customer_id text,
  stripe_subscription_id text,
  scans_used_today integer not null default 0,
  scans_reset_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table public.sites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  url text not null,
  label text,
  created_at timestamptz not null default now()
);

create table public.scans (
  id uuid primary key default gen_random_uuid(),
  site_id uuid references public.sites(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  status text not null default 'queued',      -- 'queued' | 'running' | 'complete' | 'failed'
  security_score integer,
  seo_score integer,
  performance_score integer,
  overall_score integer,
  pages_crawled integer default 0,
  started_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.issues (
  id uuid primary key default gen_random_uuid(),
  scan_id uuid references public.scans(id) on delete cascade,
  category text not null,                     -- 'security' | 'seo' | 'performance'
  severity text not null,                     -- 'critical' | 'high' | 'medium' | 'low'
  title text not null,
  description text not null,
  affected_file text,
  affected_line integer,
  affected_url text,
  fix_prompt text not null,                   -- the AI prompt to copy-paste
  tool_hint text,                             -- 'cursor' | 'bolt' | 'windsurf' | 'any'
  is_resolved boolean not null default false,
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);

-- Row level security
alter table public.profiles enable row level security;
alter table public.sites enable row level security;
alter table public.scans enable row level security;
alter table public.issues enable row level security;

create policy "Users see own profile" on public.profiles for all using (auth.uid() = id);
create policy "Users see own sites" on public.sites for all using (auth.uid() = user_id);
create policy "Users see own scans" on public.scans for all using (auth.uid() = user_id);
create policy "Users see own issues" on public.issues for all
  using (scan_id in (select id from public.scans where user_id = auth.uid()));
