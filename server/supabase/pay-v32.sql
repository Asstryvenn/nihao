-- Feiluna v32: оплата через Freedom Pay. Заказы и продление подписки.
-- Можно запускать повторно, старые данные не трогает.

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

-- Проверка: должна выйти 1 строка, rls = true, server = true, browser = false
select c.relname as table_name, c.relrowsecurity as rls,
       has_table_privilege('service_role', c.oid, 'select, insert') as server,
       has_table_privilege('anon', c.oid, 'select') or has_table_privilege('authenticated', c.oid, 'select') as browser
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
 where n.nspname = 'public' and c.relname = 'pay_orders';
