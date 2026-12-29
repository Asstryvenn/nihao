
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
