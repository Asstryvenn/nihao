import { route, json } from '@/lib/http.js';
import { gate, student } from '@/lib/ai/brain.js';
import { plan, insights } from '@/lib/ai/coach.js';
import { over } from '@/lib/limit.js';

export const maxDuration = 60;
/* План на сегодня. Не тратит дневные сообщения: модель зовём раз в день и после пробника */
export const POST = route(async req => {
  const g = await gate(req, { size: 10_000, count: false });
  if (g.no) return g.no;
  if (await over('ai:c:' + g.p.id, 40, 3600)) return json({ error: 'rate_limited', code: 'rate_limited' }, 429);
  const s = await student(g.p, { est: g.b.est }), grew = await insights(g.p, s);
  const r = await plan(g, s, { after: g.b.after === true, ai: s.sn.coach !== 0 });
  return json({ plan: r, streak: s.streak, weak: s.T.weak.slice(0, 3), grew });
});
