import { route, jpeg } from '@/lib/http.js';
import { gate, cut, system, wrap, flow, stream, shorten, buildUserContext, student, ticket } from '@/lib/ai/brain.js';
import { toolsFor } from '@/lib/ai/tools.js';
import { refs } from '@/lib/ai/train.js';

export const maxDuration = 60;
const IN = 30_000;
/* Разговор с Feiluna AI. Роли только user и assistant, роль system ставит сервер */
export const POST = route(async req => {
  let msgs = [], images = [];
  const g = await gate(req, {
    size: 2_400_000,
    check(b) {
      if (!Array.isArray(b.turns)) return ['bad', 400];
      let size = 0;
      for (const m of b.turns.slice(-24).reverse()) { const c = cut(m?.content, 24_000); if (!c || (size += c.length) > IN) break; msgs.unshift({ role: m.role === 'assistant' ? 'assistant' : 'user', content: c }); }
      if (!msgs.length || msgs.at(-1).role !== 'user') return b.turns.length ? ['prompt_too_large', 413] : ['bad', 400];
      if (Array.isArray(b.images) && b.images.length) { images = b.images.slice(0, 2).map(x => jpeg(x, 1_100_000)); if (images.some(x => !x)) return ['image_rejected', 400]; }
    },
  });
  if (g.no) return g.no;
  const { b, p } = g, mine = b.cx !== false, ask = msgs.at(-1).content, old = cut(b.sum, 1600);
  const s = mine ? await student(p, { est: b.est }) : null, mem = !!s && s.sn.mem !== 0;
  const data = mine ? await buildUserContext(p, { s }) : 'Ученик закрыл доступ к своим данным. Ты ничего о нём не знаешь, не догадывайся.';
  const deep = b.deep === true, big = deep ? await g.big() : '', ex = await refs('chat'), o = { lang: g.lang, refs: ex, data };
  const turns = [...(old ? [{ role: 'user', content: wrap('начало_разговора', old) }] : []), ...msgs];
  if (images.length) turns[turns.length - 1] = { role: 'user', content: [{ type: 'text', text: ask }, ...images.map(url => ({ type: 'image_url', image_url: { url } }))] };
  const ctx = { p, pro: g.pl.pro, lang: g.lang, k: s?.k || {} }, tools = toolsFor({ mine, mem });
  if (!s) { const { kb } = await import('@/lib/ai/kb.js'); ctx.k = await kb(); }

  return stream(g, async function* (signal) {
    if (g.slow) yield { fast: 1 };
    let r;
    if (deep && !g.slow) {
      /* глубокий разбор: быстрая модель собирает данные инструментами, большая думает и пишет */
      const got = [];
      yield* flow(g, { task: 'gather', model: g.hands, messages: [{ role: 'system', content: system(g.s, ['chat', 'gather'], o) }, ...turns], max: 700, tools, ctx, signal, quiet: 1, got });
      r = yield* flow(g, { task: 'chat', model: big, messages: [{ role: 'system', content: system(g.s, ['chat', 'deep'], { ...o, data: data + (got.length ? '\n\n' + wrap('найдено_на_сайте', got.join('\n').slice(0, 24_000)) : '') + '\n\nИнструменты уже отработали, новых вызовов нет.' }) }, ...turns], max: 6000, signal });
    } else r = yield* flow(g, { task: 'chat', model: g.hands, messages: [{ role: 'system', content: system(g.s, ['chat', deep ? 'deep' : 'fast'], o) }, ...turns], max: deep ? 2400 : 1100, tools, ctx, signal });
    if (!r.text.trim()) { await g.undo(); yield { end: 'content_filter' }; return; }
    const log = ticket('chat', ask, r.text.trim());
    if (log) yield { log: log.k };
    yield { end: r.end || 'stop' };
    const all = msgs.reduce((n, m) => n + m.content.length, 0);
    if (msgs.length > 14 || (msgs.length > 6 && all > 14_000)) { const n = msgs.length - 5, t = await shorten(g, msgs.slice(0, n), old); if (t) yield { sum: { t, n } }; }
  });
});
