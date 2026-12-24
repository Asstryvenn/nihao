-- Feiluna v26: роли, тарифы, ИИ, лимиты, админка. Можно запускать повторно.

alter table public.profiles add column if not exists role text not null default 'user';
alter table public.profiles add column if not exists blocked boolean not null default false;
alter table public.profiles add column if not exists plan text not null default 'free';
alter table public.profiles add column if not exists plan_expires_at timestamptz;
alter table public.profiles add column if not exists plan_period text;
alter table public.profiles add column if not exists plan_at timestamptz;
alter table public.profiles add column if not exists pay_customer_id text;
alter table public.profiles add column if not exists pay_sub_id text;
alter table public.profiles add column if not exists last_seen timestamptz;
alter table public.profiles add column if not exists terms_at timestamptz;
alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles add constraint profiles_role_check check (role in ('user', 'admin'));
alter table public.profiles drop constraint if exists profiles_plan_check;
alter table public.profiles add constraint profiles_plan_check check (plan in ('free', 'pro'));
create index if not exists profiles_created_idx on public.profiles (created_at);
create index if not exists profiles_seen_idx on public.profiles (last_seen);

alter table public.feedback add column if not exists status text not null default 'new';
alter table public.feedback drop constraint if exists feedback_status_check;
alter table public.feedback add constraint feedback_status_check check (status in ('new', 'work', 'done'));

-- расход ИИ: только счётчики, самих вопросов и ответов здесь нет
create table if not exists public.ai_usage (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users (id) on delete set null,
  task text not null,
  model text not null,
  tokens_in int not null default 0,
  tokens_out int not null default 0,
  cost numeric(12, 6) not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists ai_usage_time_idx on public.ai_usage (created_at);
create index if not exists ai_usage_user_idx on public.ai_usage (user_id);

-- счётчики частоты
create table if not exists public.hits (
  k text primary key,
  n int not null default 0,
  until timestamptz not null
);
create index if not exists hits_until_idx on public.hits (until);

create table if not exists public.activity (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  primary key (user_id, day)
);
create index if not exists activity_day_idx on public.activity (day);

create table if not exists public.settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- правки вузов, профессоров, задач и слов поверх файлов сайта
create table if not exists public.content (
  kind text not null check (kind in ('uni', 'prof', 'q', 'hsk')),
  id text not null,
  data jsonb not null default '{}',
  hidden boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (kind, id)
);

create table if not exists public.billing_events (
  id text primary key,
  type text not null,
  created_at timestamptz not null default now()
);

-- кто и что менял в админке
create table if not exists public.admin_log (
  id bigint generated always as identity primary key,
  admin_id uuid,
  action text not null,
  target text not null default '',
  info jsonb not null default '{}',
  created_at timestamptz not null default now()
);

alter table public.ai_usage enable row level security;
alter table public.hits enable row level security;
alter table public.activity enable row level security;
alter table public.settings enable row level security;
alter table public.content enable row level security;
alter table public.billing_events enable row level security;
alter table public.admin_log enable row level security;

-- Счётчик одной операцией: параллельные запросы лимит не обойдут
create or replace function public.hit(p_key text, p_secs int)
returns int language sql security definer set search_path = '' as $$
  insert into public.hits as h (k, n, until) values (p_key, 1, now() + make_interval(secs => p_secs))
  on conflict (k) do update set
    n = case when h.until < now() then 1 else h.n + 1 end,
    until = case when h.until < now() then excluded.until else h.until end
  returning n;
$$;
-- вернуть попытку, если ответ не получился
create or replace function public.unhit(p_key text)
returns void language sql security definer set search_path = '' as $$
  update public.hits set n = greatest(n - 1, 0) where k = p_key;
$$;

create or replace function public.ai_spent()
returns numeric language sql stable security definer set search_path = '' as $$
  select coalesce(sum(cost), 0) from public.ai_usage where created_at >= date_trunc('month', now());
$$;

create or replace function public.admin_stats()
returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'users', (select count(*) from public.profiles),
    'active7', (select count(*) from public.profiles where last_seen > now() - interval '7 days'),
    'saved', (select count(*) from public.saved_unis),
    'pro', (select count(*) from public.profiles where plan = 'pro' and (plan_expires_at is null or plan_expires_at > now())),
    'tickets', (select count(*) from public.feedback where status <> 'done'),
    'ai_day', (select count(*) from public.ai_usage where created_at >= date_trunc('day', now())),
    'ai_month', (select count(*) from public.ai_usage where created_at >= date_trunc('month', now())),
    'cost_day', (select coalesce(sum(cost), 0) from public.ai_usage where created_at >= date_trunc('day', now())),
    'cost_month', (select coalesce(sum(cost), 0) from public.ai_usage where created_at >= date_trunc('month', now())),
    'days', (select jsonb_agg(jsonb_build_object('d', x.d,
        'r', (select count(*) from public.profiles p where p.created_at >= x.d and p.created_at < x.d + 1),
        'a', (select count(*) from public.activity a where a.day = x.d)) order by x.d)
      from (select (current_date - g)::date as d from generate_series(0, 29) g) x)
  );
$$;

create or replace function public.admin_users(p_q text, p_limit int, p_offset int)
returns jsonb language sql stable security definer set search_path = '' as $$
  with f as (
    select p.* from public.profiles p
     where coalesce(p_q, '') = '' or strpos(lower(p.email), lower(p_q)) > 0 or strpos(lower(p.name), lower(p_q)) > 0
  ), pg as (
    select * from f order by created_at desc, id limit least(greatest(p_limit, 1), 100) offset greatest(p_offset, 0)
  )
  select jsonb_build_object('total', (select count(*) from f), 'rows', coalesce((select jsonb_agg(jsonb_build_object(
    'id', p.id, 'email', p.email, 'name', p.name, 'created_at', p.created_at, 'last_seen', p.last_seen,
    'verified', p.email_verified, 'role', p.role, 'blocked', p.blocked, 'plan', p.plan, 'plan_expires_at', p.plan_expires_at,
    'ank', p.data -> 'ank', 'saved', (select count(*) from public.saved_unis s where s.user_id = p.id)) order by p.created_at desc, p.id) from pg p), '[]'::jsonb));
$$;

revoke all on function public.hit(text, int), public.unhit(text), public.ai_spent(), public.admin_stats(), public.admin_users(text, int, int) from public, anon, authenticated;
grant execute on function public.hit(text, int), public.unhit(text), public.ai_spent(), public.admin_stats(), public.admin_users(text, int, int) to service_role;

grant select, insert, update, delete on table
  public.ai_usage, public.hits, public.activity, public.settings, public.content, public.billing_events, public.admin_log
  to service_role;
revoke all on table
  public.ai_usage, public.hits, public.activity, public.settings, public.content, public.billing_events, public.admin_log
  from anon, authenticated;
notify pgrst, 'reload schema';
