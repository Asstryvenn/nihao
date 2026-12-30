import { createHmac } from 'node:crypto';
import { route, json, body, fail } from '@/lib/http.js';
import { admin } from '@/lib/db.js';
import { need } from '@/lib/env.js';
import { ipOf } from '@/lib/limit.js';

/* Открытый мир: кто рядом. Своего текста игроки не пишут, сюда приходят только числа и номера из готовых списков,
   поэтому показать другому что-то обидное нельзя. Имени, почты и адреса мы не берём */
const PL = ['street', 'grove', 'lake', 'hill', 'campus', 'night', 'sea', 'snow'], OUT = ['start', 'tea', 'fest', 'panda', 'ninja', 'sailor', 'wizard', 'space', 'hunter', 'monkey', 'cyber', 'detect', 'moon', 'dragon', 'block', 'feiluna'];
const num = (v, a, b) => { const x = +v; return Number.isFinite(x) ? Math.min(b, Math.max(a, Math.round(x * 100) / 100)) : 0; }, int = (v, b) => Math.floor(num(v, 0, b));
const mem = new Map(), cnt = new Map();
let off = 0;
/* счёт запросов держим в памяти: их много, базу из-за них дёргать дорого */
const many = ip => { const t = Date.now(), v = cnt.get(ip); if (cnt.size > 4000) cnt.clear(); if (!v || v[1] < t) { cnt.set(ip, [1, t + 60_000]); return false; } return ++v[0] > 400; };
/* запасной путь, пока в базе нет таблицы: видны те, кто попал на тот же сервер */
const near = (id, p, d) => {
  const t = Date.now();
  mem.set(id, { p, d, t });
  for (const [k, v] of mem) if (t - v.t > 12_000) mem.delete(k);
  const a = [];
  for (const [k, v] of mem) if (k !== id && v.p === p && a.length < 12) a.push({ ...v.d, i: k });
  return a;
};
export const POST = route(async req => {
  if (many(ipOf(req))) return fail('Слишком часто', 429);
  const b = await body(req, 1200), o = Array.isArray(b.o) ? b.o : [];
  if (!/^[0-9a-f]{16}$/.test(b.k || '') || !PL.includes(b.p)) return fail('Не то место');
  const id = createHmac('sha256', need('SESSION_SECRET')).update('ig:' + b.k).digest('hex').slice(0, 16);
  const d = { x: num(b.x, -80, 80), z: num(b.z, -80, 80), r: num(b.r, -7, 7), n: int(b.n, 143), e: int(b.e, 7), q: int(b.q, 1e6), o: [OUT.includes(o[0]) ? o[0] : 'start', /^[a-z0-9]{0,12}$/.test(o[1] || '') ? o[1] || '' : '', int(o[2], 4), int(o[3], 7), int(o[4], 3)] };
  if (Date.now() > off) {
    const { data, error } = await admin().rpc('igra_beat', { p_id: id, p_p: b.p, p_d: d });
    if (!error) return json({ p: data || [] });
    console.error('igra_beat:', error.message);
    off = Date.now() + 300_000;
  }
  return json({ p: near(id, b.p, d) });
});
