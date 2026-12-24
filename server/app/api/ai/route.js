import { route, json, fail, body, jpeg } from '@/lib/http.js';
import { me } from '@/lib/session.js';
import { settings } from '@/lib/settings.js';
import { planOf } from '@/lib/plan.js';
import { hit, unhit, ipOf } from '@/lib/limit.js';
import { TASKS, aiOn, modelOf, sysOf, call, note, spent } from '@/lib/ai.js';

export const maxDuration = 60;
const no = (code, s, more) => fail(code, s, { code, ...more }), day = () => new Date().toISOString().slice(0, 10);
const cut = (v, n) => (typeof v === 'string' ? v.replace(/\u0000/g, '').slice(0, n) : '');

/* Вопрос к ИИ. Ключ OpenAI живёт только здесь, в браузер он не попадает */
export const POST = route(async req => {
  const p = await me();
  if (!p) return no('auth', 401);
  if (!aiOn()) return no('off', 503);
  const b = await body(req, 2_400_000), task = Object.hasOwn(TASKS, b.task) ? b.task : '', t = TASKS[task];
  if (!t) return no('bad', 400);

  /* собираем сообщения: роли только user и assistant, system ставит сервер */
  let msgs = [], size = 0;
  const chat = task === 'chat';
  if (chat) {
    if (!Array.isArray(b.turns)) return no('bad', 400);
    for (const m of b.turns.slice(-24).reverse()) {
      const c = cut(m?.content, 24_000);
      if (!c || (size += c.length) > t.in) break;
      msgs.unshift({ role: m.role === 'assistant' ? 'assistant' : 'user', content: c });
    }
  } else {
    const c = typeof b.input === 'string' ? b.input : '';
    if (c.length > t.in) return no('prompt_too_large', 413);
    if (c.trim()) msgs = [{ role: 'user', content: cut(c, t.in) }];
  }
  if (!msgs.length || msgs.at(-1).role !== 'user') return no(b.turns?.length ? 'prompt_too_large' : 'bad', b.turns?.length ? 413 : 400);
  if (chat && Array.isArray(b.images) && b.images.length) {
    const im = b.images.slice(0, 2).map(x => jpeg(x, 1_100_000));
    if (im.some(x => !x)) return no('image_rejected', 400);
    msgs.at(-1).content = [{ type: 'text', text: msgs.at(-1).content }, ...im.map(url => ({ type: 'image_url', image_url: { url } }))];
  }

  /* лимиты: минута на человека и на адрес, потом день. Нет счётчиков в базе, значит нет и ИИ: без счёта ключ не тратим */
  const s = await settings(), pl = await planOf(p), max = pl.pro ? s.ai.pro : s.ai.free;
  if (t.pro && !pl.pro) return no('pro', 403);
  const m1 = await hit('ai:m:' + p.id, 60), m2 = await hit('ai:ip:' + ipOf(req), 60);
  if (m1 == null || m2 == null) return no('off', 503);
  if (m1 > 8 || m2 > 24) return no('rate_limited', 429);
  const money = await spent();
  if (money == null || money >= s.ai.month_usd) return no('budget', 503);
  const key = `ai:d:${p.id}:${day()}`, n = await hit(key, 90_000);
  if (n == null) return no('off', 503);
  if (n > max) return no('limit', 429, { max, pro: pl.pro });

  const model = modelOf(s), deep = chat && b.deep === true;
  const messages = [{ role: 'system', content: sysOf(s, task, { lang: b.lang, deep, ctx: cut(b.ctx, 9000).replace(/<\/?\s*данные_ученика[^>]*>/gi, '') }) }, ...msgs];
  const ac = new AbortController(), len = JSON.stringify(messages.map(x => (typeof x.content === 'string' ? x.content : x.content[0].text))).length;
  const left = { 'x-ai-left': String(Math.max(0, max - n)) };
  let r;
  try { r = await call(model, messages, deep ? t.deep : t.out, { stream: chat, signal: AbortSignal.any([ac.signal, AbortSignal.timeout(55_000)]) }); } catch (e) { await unhit(key); console.error('openai:', e.name); return no('off', 502); }
  if (!r.ok) {
    await unhit(key);
    /* текст ошибки OpenAI остаётся в журнале, человеку только код */
    console.error('openai', r.status, (await r.text().catch(() => '')).slice(0, 300));
    return no(r.status === 429 ? 'busy' : r.status === 400 ? 'refused' : 'off', r.status === 429 ? 429 : 502);
  }
  if (!chat) {
    const j = await r.json(), c = j.choices?.[0], u = j.usage || {};
    await note(p.id, task, model, u.prompt_tokens || 0, u.completion_tokens || 0);
    if (!c?.message?.content) { await unhit(key); return no('refused', 502); }
    return Response.json({ text: c.message.content, left: Math.max(0, max - n) }, { headers: { 'cache-control': 'no-store', ...left } });
  }
  /* чат печатаем по мере ответа: строки JSON, {"d":"кусок"} и в конце {"end":"stop"} */
  const rd = r.body.getReader(), dec = new TextDecoder(), enc = new TextEncoder();
  let buf = '', out = 0, use = null, end = '', saved = false;
  const save = async () => { if (saved) return; saved = true; await note(p.id, task, model, use?.prompt_tokens ?? Math.ceil(len / 3), use?.completion_tokens ?? Math.ceil(out / 3)); if (!out) await unhit(key); };
  return new Response(new ReadableStream({
    async pull(c) {
      const put = o => c.enqueue(enc.encode(JSON.stringify(o) + '\n'));
      try {
        for (;;) {
          const { done, value } = await rd.read();
          if (done) { await save(); put({ end: end || 'cut' }); return c.close(); }
          buf += dec.decode(value, { stream: true });
          const l = buf.split('\n'); buf = l.pop();
          let d = '';
          for (const x of l) {
            if (!x.startsWith('data: ') || x.includes('[DONE]')) continue;
            const j = JSON.parse(x.slice(6)), q = j.choices?.[0];
            if (j.usage) use = j.usage;
            if (q?.delta?.content) d += q.delta.content;
            if (q?.finish_reason) end = q.finish_reason;
          }
          if (d) { out += d.length; return put({ d }); }
        }
      } catch (e) { console.error('openai stream:', e.name); await save(); try { put({ end: 'cut' }); c.close(); } catch {} }
    },
    async cancel() { ac.abort(); await save(); },
  }), { headers: { 'content-type': 'application/x-ndjson; charset=utf-8', 'cache-control': 'no-store', ...left } });
});
