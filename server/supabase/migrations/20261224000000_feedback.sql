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
