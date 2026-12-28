import { route } from '@/lib/http.js';
import { gate, cut, wrap, answer, give } from '@/lib/ai/brain.js';
import { match } from '@/lib/ai/schemas.js';
import { rankProfs } from '@/lib/ai/match.js';
import { kb } from '@/lib/ai/kb.js';

export const maxDuration = 60;
/* Профессор под проект: один короткий вызов превращает описание в английские термины, дальше ищет код по базе. Бесплатно видны первые пять */
export const POST = route(async req => {
  const g = await gate(req, { size: 8_000, check: b => (cut(b.text, 800).trim().length < 3 ? ['short', 400] : null) });
  if (g.no) return g.no;
  const text = cut(g.b.text, 800).trim();
  return give(g, 'match', async () => {
    const v = await answer(g, { task: 'match', parts: ['match'], schema: match, max: 700, input: wrap('тема_ученика', text) });
    const k = await kb(), r = v.ok ? rankProfs(k.p, v.terms, v.field === 'any' ? '' : v.field, 24) : { n: 0, l: [] }, l = r.l.slice(0, g.pl.pro ? 24 : 5);
    return { ok: v.ok, terms: v.terms.slice(0, 8), n: r.n, more: r.l.length - l.length, l: l.map(x => ({ p: x.p, hit: x.hit })) };
  });
});
