import { fail, body } from '@/lib/http.js';
import { me } from '@/lib/session.js';
import { settings } from '@/lib/settings.js';
import { planOf } from '@/lib/plan.js';
import { hit, unhit, ipOf } from '@/lib/limit.js';
import { aiOn, modelOf, deepOf, handsOf, spent } from './models.js';

export const no = (code, status, more) => ({ no: fail(code, status, { code, ...more }) });
export const today = () => new Date().toISOString().slice(0, 10);
export const cut = (v, n) => (typeof v === 'string' ? v.replace(/\u0000/g, '').slice(0, n) : '');

/* Один вход для всех навыков ИИ: кто пришёл, тариф, лимиты за минуту и за день, месячный бюджет.
   Нет счётчиков в базе, значит нет и ИИ: без счёта ключ не тратим */
export async function gate(req, { size = 60_000, pro = false, count = true, budget = 1, check } = {}) {
  const p = await me();
  if (!p) return no('auth', 401);
  if (!aiOn()) return no('off', 503);
  const b = await body(req, size), s = await settings(), pl = await planOf(p), max = pl.full ? s.ai.pro : s.ai.free;
  const bad = check?.(b, pl);
  if (bad) return no(...bad);
  if (pro && !pl.pro) return no('pro', 403);
  const m1 = await hit('ai:m:' + p.id, 60), m2 = await hit('ai:ip:' + ipOf(req), 60);
  if (m1 == null || m2 == null) return no('off', 503);
  if (m1 > 10 || m2 > 30) return no('rate_limited', 429);
  const money = await spent();
  if (money == null || money >= s.ai.month_usd * budget) return no('budget', 503);
  const key = `ai:d:${p.id}:${today()}`;
  let n = 0;
  if (count) {
    n = await hit(key, 90_000);
    if (n == null) return no('off', 503);
    if (n > max) return no('limit', 429, { max, pro: pl.pro });
  }
  const g = {
    p, s, b, pl, lang: ['en', 'ru', 'kk'].includes(b.lang) ? b.lang : 'en', fast: modelOf(s), hands: handsOf(s), left: Math.max(0, max - n), slow: false,
    undo: async () => { if (count) await unhit(key); },
    /* большая модель стоит в 10 раз дороже, у неё своя дневная норма. Кончилась: отвечает быстрая, человек об этом знает */
    async big() { const x = await hit(`ai:x:${p.id}:${today()}`, 90_000), top = pl.full ? s.ai.deep_pro : s.ai.deep_free; if (x == null || x > top) { g.slow = true; return g.fast; } return deepOf(s); },
  };
  return g;
}
