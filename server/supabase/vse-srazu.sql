-- Nihao: вся база одним файлом. Можно запускать повторно.

-- Nihao: профили, коды из письма, Telegram, сохранённые вузы, журнал рассылки
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  name text not null default '',
  data jsonb not null default '{}'::jsonb,
  email_verified boolean not null default false,
  telegram_chat_id bigint unique,
  telegram_username text,
  notify_email boolean not null default true,
  notify_telegram boolean not null default true,
  notify_plan boolean not null default false,
  two_factor_enabled boolean not null default true,
  session_from timestamptz, -- входы раньше этого времени не действуют
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists profiles_email_idx on public.profiles (lower(email));

create table if not exists public.otp_codes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  purpose text not null check (purpose in ('signup', 'login', 'reset')),
  code_hash text not null,
  attempts int not null default 0,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists otp_codes_user_idx on public.otp_codes (user_id, created_at desc);

create table if not exists public.telegram_links (
  token_hash text primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists public.saved_unis (
  user_id uuid not null references auth.users (id) on delete cascade,
  uni_id text not null,
  name text not null,
  deadline date,
  category text not null default '',
  missing text[] not null default '{}',
  primary key (user_id, uni_id)
);
create index if not exists saved_unis_deadline_idx on public.saved_unis (deadline);

-- одна рассылка в день на человека и канал, даже если cron сработал дважды
create table if not exists public.notification_log (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  channel text not null check (channel in ('email', 'telegram')),
  primary key (user_id, day, channel)
);

-- Все таблицы закрыты: с ними работает только сервер ключом service_role
alter table public.profiles enable row level security;
alter table public.otp_codes enable row level security;
alter table public.telegram_links enable row level security;
alter table public.saved_unis enable row level security;
alter table public.notification_log enable row level security;

-- Проверка кода одной операцией: параллельные запросы не обойдут лимит попыток
create or replace function public.use_otp(p_user uuid, p_purpose text, p_hash text, p_max int default 5)
returns text language plpgsql security definer set search_path = '' as $$
declare r public.otp_codes;
begin
  select * into r from public.otp_codes
   where user_id = p_user and purpose = p_purpose and used_at is null
   order by created_at desc limit 1 for update;
  if not found then return 'none'; end if;
  if r.expires_at < now() then return 'expired'; end if;
  if r.attempts >= p_max then return 'locked'; end if;
  if r.code_hash = p_hash then
    update public.otp_codes set used_at = now() where id = r.id;
    return 'ok';
  end if;
  update public.otp_codes set attempts = attempts + 1 where id = r.id;
  if r.attempts + 1 >= p_max then return 'locked'; end if;
  return 'wrong';
end $$;
revoke all on function public.use_otp(uuid, text, text, int) from public, anon, authenticated;
grant execute on function public.use_otp(uuid, text, text, int) to service_role;

-- Сообщения об ошибках, идеи и вопросы в поддержку
create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  -- вместе с аккаунтом стираются и его сообщения
  user_id uuid references auth.users (id) on delete cascade,
  kind text not null check (kind in ('bug', 'idea', 'support')),
  category text not null default '',
  text text not null,
  email text,
  info jsonb not null default '{}',
  screenshot text,
  ip_hash text not null,
  created_at timestamptz not null default now()
);
create index if not exists feedback_rate_idx on public.feedback (ip_hash, created_at);
alter table public.feedback enable row level security;

-- С 30 мая 2026 новые проекты Supabase не открывают таблицы через API сами, права нужны явные.
-- Доступ только у сервера (secret key), браузеру таблицы закрыты.
grant usage on schema public to service_role;
grant select, insert, update, delete on table
  public.profiles, public.otp_codes, public.telegram_links,
  public.saved_unis, public.notification_log, public.feedback
  to service_role;
revoke all on table
  public.profiles, public.otp_codes, public.telegram_links,
  public.saved_unis, public.notification_log, public.feedback
  from anon, authenticated;

-- Проверка: должно выйти 6 строк, везде rls = true и server = true
select c.relname as table_name, c.relrowsecurity as rls,
       has_table_privilege('service_role', c.oid, 'select, insert') as server
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
 where n.nspname = 'public' and c.relkind = 'r'
   and c.relname in ('profiles','otp_codes','telegram_links','saved_unis','notification_log','feedback')
 order by 1;
