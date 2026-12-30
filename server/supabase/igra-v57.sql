-- Feiluna v57: кто сейчас гуляет в открытом мире игры. Имён, почты и адресов здесь нет:
-- id это отпечаток случайного ключа из браузера, прозвище это номер из готового списка, фраза тоже номер.
create table if not exists public.igra_players (
  id text primary key check (char_length(id) <= 24),
  p text not null check (char_length(p) <= 12),
  d jsonb not null check (pg_column_size(d) < 600),
  at timestamptz not null default now()
);
create index if not exists igra_players_idx on public.igra_players (p, at desc);
alter table public.igra_players enable row level security;
-- ходит сюда только сервер, из браузера таблица закрыта
grant select, insert, update, delete on table public.igra_players to service_role;
revoke all on table public.igra_players from anon, authenticated;

-- один запрос: записать себя, убрать тех, кто ушёл, вернуть соседей
create or replace function public.igra_beat(p_id text, p_p text, p_d jsonb)
returns jsonb language plpgsql volatile security definer set search_path = '' as $$
begin
  insert into public.igra_players (id, p, d, at) values (p_id, p_p, p_d, now())
    on conflict (id) do update set p = excluded.p, d = excluded.d, at = now();
  if random() < 0.05 then delete from public.igra_players where at < now() - interval '2 minutes'; end if;
  return (select coalesce(jsonb_agg(x.d || jsonb_build_object('i', x.id)), '[]'::jsonb) from (
    select id, d from public.igra_players where p = p_p and id <> p_id and at > now() - interval '12 seconds' order by at desc limit 12) x);
end $$;
revoke all on function public.igra_beat(text, text, jsonb) from public, anon, authenticated;
grant execute on function public.igra_beat(text, text, jsonb) to service_role;
notify pgrst, 'reload schema';
