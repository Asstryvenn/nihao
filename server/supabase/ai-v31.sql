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

-- Проверка: должно выйти 4 строки, везде rls = true, server = true, browser = false
select c.relname as table_name, c.relrowsecurity as rls,
       has_table_privilege('service_role', c.oid, 'select, insert') as server,
       has_table_privilege('anon', c.oid, 'select') or has_table_privilege('authenticated', c.oid, 'select') as browser
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
 where n.nspname = 'public' and c.relname in ('ai_memory', 'ai_insights', 'ai_daily', 'ai_training_logs')
 order by 1;
