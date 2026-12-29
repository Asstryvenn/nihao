-- Feiluna: вся база одним файлом. Можно запускать повторно.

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

-- Feiluna v31: единый мозг ИИ. Память, прогресс по темам, план дня, журнал для обучения.
-- Можно запускать повторно, старые данные не трогает.

-- Факты о человеке из разговоров. Он видит и стирает их в настройках
create table if not exists public.ai_memory (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  fact text not null check (char_length(fact) between 1 and 200),
  created_at timestamptz not null default now()
);
create index if not exists ai_memory_user_idx on public.ai_memory (user_id, created_at desc);

-- Темы CSCA: слабая, средняя, сильная. strong_at: когда слабая тема стала сильной
create table if not exists public.ai_insights (
  user_id uuid not null references auth.users (id) on delete cascade,
  topic text not null,
  status text not null check (status in ('weak', 'mid', 'strong')),
  p int not null default 0,
  n int not null default 0,
  strong_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, topic)
);

-- План коуча на день: модель зовём один раз, дальше отдаём готовое
create table if not exists public.ai_daily (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  lang text not null default 'en',
  plan jsonb not null,
  n int not null default 1,
  primary key (user_id, day)
);

-- Журнал для обучения. Здесь нет ни имени, ни почты, ни ссылки на аккаунт
create table if not exists public.ai_training_logs (
  id uuid primary key default gen_random_uuid(),
  task_type text not null check (task_type in ('chat', 'tutor', 'essay', 'email', 'chances')),
  system_prompt_version text not null default '',
  user_input text not null,
  assistant_output text not null,
  user_feedback text check (user_feedback in ('like', 'dislike')),
  is_reference boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists ai_training_time_idx on public.ai_training_logs (created_at desc);
create index if not exists ai_training_ref_idx on public.ai_training_logs (task_type) where is_reference;

alter table public.ai_memory enable row level security;
alter table public.ai_insights enable row level security;
alter table public.ai_daily enable row level security;
alter table public.ai_training_logs enable row level security;

-- ходит сюда только сервер, из браузера таблицы закрыты
grant select, insert, update, delete on table public.ai_memory, public.ai_insights, public.ai_daily, public.ai_training_logs to service_role;
revoke all on table public.ai_memory, public.ai_insights, public.ai_daily, public.ai_training_logs from anon, authenticated;
notify pgrst, 'reload schema';

-- Feiluna v32: оплата через Freedom Pay. Заказы и продление подписки.

-- Каждый платёж: первый (first) и продление (renew). till: до какого дня оплачено
create table if not exists public.pay_orders (
  id text primary key check (char_length(id) <= 50),
  user_id uuid references auth.users (id) on delete set null,
  kind text not null check (kind in ('first', 'renew')),
  period text not null check (period in ('month', 'year')),
  amount int not null check (amount > 0),
  status text not null default 'new' check (status in ('new', 'paid', 'fail')),
  payment_id text,
  card text,
  till timestamptz,
  test boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists pay_orders_user_idx on public.pay_orders (user_id, created_at desc);
create index if not exists pay_orders_open_idx on public.pay_orders (created_at desc) where status = 'new';

-- Подписка: когда списать, продлевать ли, сколько попыток не прошло, по какой цене
alter table public.profiles add column if not exists pay_next timestamptz;
alter table public.profiles add column if not exists pay_renew boolean not null default false;
alter table public.profiles add column if not exists pay_tries int not null default 0;
alter table public.profiles add column if not exists pay_amount int;
create index if not exists profiles_pay_next_idx on public.profiles (pay_next) where pay_renew;

alter table public.pay_orders enable row level security;
-- ходит сюда только сервер, из браузера таблица закрыта
grant select, insert, update, delete on table public.pay_orders to service_role;
revoke all on table public.pay_orders from anon, authenticated;
notify pgrst, 'reload schema';

-- Feiluna v49: счётчик посещений. Имён, почты и адресов здесь нет: vid это отпечаток, который каждый день новый.
create table if not exists public.visits (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  sid text not null check (char_length(sid) <= 24),
  vid text not null check (char_length(vid) <= 24),
  k text not null check (k in ('view', 'time', 'tap', 'film', 'err')),
  p text not null check (char_length(p) <= 80),
  a text not null default '' check (char_length(a) <= 80),
  l text not null default '' check (char_length(l) <= 80),
  ms int not null default 0,
  sc smallint not null default 0,
  src text not null default '',
  lang text not null default '',
  dev text not null default '',
  br text not null default '',
  cc text not null default '',
  acc boolean not null default false
);
create index if not exists visits_at_idx on public.visits (at desc);
create index if not exists visits_sid_idx on public.visits (sid, id);
alter table public.visits enable row level security;
-- ходит сюда только сервер, из браузера таблица закрыта
grant select, insert, delete on table public.visits to service_role;
revoke all on table public.visits from anon, authenticated;

-- Вся статистика одним запросом. Время по Астане (UTC+5)
create or replace function public.admin_visits(p_days int)
returns jsonb language sql stable security definer set search_path = '' as $$
  with d0 as (
    select (now() at time zone 'Etc/GMT-5')::date as today, least(greatest(p_days, 1), 90) as n
  ), e as (
    select v.*, v.at at time zone 'Etc/GMT-5' as lt
      from public.visits v, d0
     where v.at >= ((d0.today - (d0.n - 1))::timestamp at time zone 'Etc/GMT-5')
  ), s as (
    select sid, min(vid) as vid, min(at) as a0, max(at) as a1, min(lt) as lt0,
           max(src) as src, max(lang) as lang, max(dev) as dev, max(br) as br, max(cc) as cc, bool_or(acc) as acc,
           count(*) filter (where k = 'view') as views, count(*) filter (where k in ('tap', 'film')) as taps,
           coalesce(sum(ms) filter (where k = 'time'), 0) as ms
      from e group by sid
  ), top as (
    select * from s order by a1 desc limit 40
  )
  select jsonb_build_object(
    'n', (select n from d0),
    'now', (select count(distinct sid) from public.visits where at > now() - interval '5 minutes'),
    'people', (select count(distinct vid) from e),
    'visits', (select count(*) from s),
    'views', (select count(*) from e where k = 'view'),
    'taps', (select count(*) from e where k in ('tap', 'film')),
    'avg', (select coalesce(round(avg(ms)), 0) from s),
    'one', (select count(*) from s where views <= 1 and taps = 0),
    'days', (select jsonb_agg(jsonb_build_object('d', x.d,
        'p', (select count(distinct e.vid) from e where e.lt::date = x.d),
        'v', (select count(*) from e where e.lt::date = x.d and e.k = 'view'),
        'r', (select count(*) from public.profiles q where (q.created_at at time zone 'Etc/GMT-5')::date = x.d)) order by x.d)
      from (select d0.today - g as d from d0, generate_series(0, d0.n - 1) g) x),
    'hours', (select coalesce(jsonb_agg(jsonb_build_array(h.w, h.h, h.c)), '[]'::jsonb)
      from (select extract(isodow from lt0)::int as w, extract(hour from lt0)::int as h, count(*) as c from s group by 1, 2) h),
    'pages', (select coalesce(jsonb_agg(to_jsonb(x) order by x.v desc, x.p), '[]'::jsonb) from (
        select p, count(*) filter (where k = 'view') as v, count(distinct sid) as u,
               coalesce(round(avg(ms) filter (where k = 'time' and ms > 0)), 0) as ms,
               coalesce(round(avg(sc) filter (where k = 'time')), 0) as sc
          from e where k in ('view', 'time') group by p order by 2 desc, 1 limit 60) x),
    'taps_top', (select coalesce(jsonb_agg(to_jsonb(x) order by x.n desc, x.a), '[]'::jsonb) from (
        select p, a, mode() within group (order by l) as l, count(*) as n, count(distinct sid) as u
          from e where k = 'tap' group by p, a order by 4 desc, 2 limit 80) x),
    'films', (select coalesce(jsonb_agg(to_jsonb(x) order by x.n desc, x.a), '[]'::jsonb) from (
        select a, mode() within group (order by l) as l, count(*) as n, count(distinct sid) as u
          from e where k = 'film' group by a order by 3 desc, 1 limit 30) x),
    'errs', (select coalesce(jsonb_agg(to_jsonb(x) order by x.n desc, x.l), '[]'::jsonb) from (
        select p, l, count(*) as n, max(at) as at from e where k = 'err' group by p, l order by 3 desc, 2 limit 20) x),
    'src', (select coalesce(jsonb_agg(jsonb_build_array(x.v, x.n) order by x.n desc), '[]'::jsonb) from (select src as v, count(*) as n from s group by 1 order by 2 desc limit 12) x),
    'dev', (select coalesce(jsonb_agg(jsonb_build_array(x.v, x.n) order by x.n desc), '[]'::jsonb) from (select dev as v, count(*) as n from s group by 1) x),
    'br', (select coalesce(jsonb_agg(jsonb_build_array(x.v, x.n) order by x.n desc), '[]'::jsonb) from (select br as v, count(*) as n from s group by 1 order by 2 desc limit 8) x),
    'lang', (select coalesce(jsonb_agg(jsonb_build_array(x.v, x.n) order by x.n desc), '[]'::jsonb) from (select lang as v, count(*) as n from s group by 1) x),
    'cc', (select coalesce(jsonb_agg(jsonb_build_array(x.v, x.n) order by x.n desc), '[]'::jsonb) from (select cc as v, count(*) as n from s group by 1 order by 2 desc limit 15) x),
    'way', jsonb_build_object(
        'all', (select count(*) from s),
        'try', (select count(distinct sid) from e where k = 'film' or p like 'kino%' or p in ('proba', 'profs')),
        'reg', (select count(distinct sid) from e where p in ('start', 'register')),
        'new', (select count(*) from public.profiles q, d0 where q.created_at >= ((d0.today - (d0.n - 1))::timestamp at time zone 'Etc/GMT-5'))),
    'live', (select coalesce(jsonb_agg(jsonb_build_object('s', t.sid, 'a', t.a0, 'b', t.a1, 'src', t.src, 'lang', t.lang, 'dev', t.dev, 'br', t.br, 'cc', t.cc, 'acc', t.acc, 'ms', t.ms,
        'e', (select coalesce(jsonb_agg(jsonb_build_array(z.at, z.k, z.p, z.l, z.ms, z.sc) order by z.id), '[]'::jsonb)
                from (select * from e where e.sid = t.sid order by e.id limit 80) z)) order by t.a1 desc), '[]'::jsonb) from top t)
  );
$$;
revoke all on function public.admin_visits(int) from public, anon, authenticated;
grant execute on function public.admin_visits(int) to service_role;
notify pgrst, 'reload schema';

-- Проверка: должно выйти 19 строк, везде rls = true, server = true, browser = false
select c.relname as table_name, c.relrowsecurity as rls,
       has_table_privilege('service_role', c.oid, 'select, insert') as server,
       has_table_privilege('anon', c.oid, 'select') or has_table_privilege('authenticated', c.oid, 'select') as browser
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
 where n.nspname = 'public' and c.relkind = 'r'
 order by 1;
