import { call, callSafe, note, NEXT } from './models.js';
import { system, wrap, SKILL } from './prompts.js';
import { refs, ticket } from './train.js';
import { runTool } from './tools.js';

/* Мозг Feiluna AI: один вход для всех навыков.
   answer: ответ карточкой по схеме. flow: живой текст с инструментами. stream: отдаёт поток в браузер */
export { buildUserContext, student } from './context.js';
export { gate, no, cut, today } from './gate.js';
export { system, wrap };

const why = r => (r.status === 429 ? ['busy', 429] : r.status === 400 ? ['refused', 502] : ['off', 502]);
export class Stop extends Error { constructor(code, status) { super(code); this.code = code; this.status = status; } }
const log = async r => console.error('openai', r.status, (await r.text().catch(() => '')).slice(0, 300)); // подробности только в журнал сервера
const time = (ms, s) => (s ? AbortSignal.any([s, AbortSignal.timeout(ms)]) : AbortSignal.timeout(ms));

/* карточка: Structured Outputs, потом та же схема проверяет ответ ещё раз. test: своя проверка смысла, вернёт замечание, и модель исправит один раз */
export async function answer(g, { task, parts, data, input, schema, model, max = 1500, ref, test, images }) {
  const sys = system(g.s, parts, { lang: g.lang, refs: ref ? await refs(ref) : [], data });
  const msgs = [{ role: 'system', content: sys }, { role: 'user', content: input }], end = time(54_000);
  let last = null;
  for (let i = 0; i < 2; i++) {
    let q; try { q = await callSafe(model || g.fast, msgs, { max, schema, signal: end }); } catch (e) { console.error('openai:', e.name); break; }
    if (!q.r.ok) { await log(q.r); if (last) break; throw new Stop(...why(q.r)); }
    const j = await q.r.json(), c = j.choices?.[0];
    await note(g.p.id, task, q.model, j.usage);
    if (c?.message?.refusal) throw new Stop('refused', 502);
    let v = null; try { v = schema.zod.parse(JSON.parse(c.message.content)); } catch { continue; }
    const t = test?.(v);
    last = t?.v || v;
    if (!t?.say) return last;
    msgs.splice(2, 2, { role: 'assistant', content: c.message.content }, { role: 'user', content: `Исправь и верни весь JSON заново: ${t.say}` });
  }
  if (!last) throw new Stop('off', 502);
  return last;
}
export const give = async (g, task, fn) => {
  try { const r = await fn(); return Response.json({ ...r, left: g.left, ...(g.slow ? { fast: 1 } : {}) }, { headers: { 'cache-control': 'no-store' } }); } catch (e) {
    await g.undo();
    if (e instanceof Stop) return Response.json({ error: e.code, code: e.code }, { status: e.status, headers: { 'cache-control': 'no-store' } });
    throw e;
  }
};

async function* events(r) {
  const dec = new TextDecoder(); let b = '';
  for await (const v of r.body) { b += dec.decode(v, { stream: true }); const l = b.split('\n'); b = l.pop(); for (const x of l) if (x.startsWith('data: ') && !x.includes('[DONE]')) yield JSON.parse(x.slice(6)); }
}
/* живой ответ. Модель может до четырёх раз позвать инструменты, каждый шаг виден человеку. quiet: текст не показываем, нужны только найденные данные */
export async function* flow(g, { task, model, messages, max, tools, ctx, signal, quiet, got }) {
  let end = '', text = '';
  for (let round = 0; round < 5; round++) {
    const last = round === 4, { r, model: m } = await callSafe(model, messages, { max, stream: true, signal, tools: tools?.length ? tools : null, choice: last ? 'none' : undefined });
    if (!r.ok) { await log(r); throw new Stop(...why(r)); }
    const calls = []; let use = null, out = 0, say = '';
    try {
      for await (const j of events(r)) {
        if (j.usage) use = j.usage;
        const c = j.choices?.[0]; if (!c) continue;
        if (c.delta?.content) { out += c.delta.content.length; say += c.delta.content; if (!quiet) { text += c.delta.content; yield { d: c.delta.content }; } }
        for (const t of c.delta?.tool_calls || []) { const x = (calls[t.index] ??= { id: '', name: '', args: '' }); if (t.id) x.id = t.id; if (t.function?.name) x.name += t.function.name; if (t.function?.arguments) { x.args += t.function.arguments; out += t.function.arguments.length; } }
        if (c.finish_reason) end = c.finish_reason;
      }
    } finally { await note(g.p.id, task, m, use || { prompt_tokens: Math.ceil(JSON.stringify(messages).length / 4), completion_tokens: Math.ceil(out / 3) }); }
    const l = calls.filter(x => x?.name).slice(0, 6);
    if (!l.length || last) break;
    messages.push({ role: 'assistant', content: say || null, tool_calls: l.map(x => ({ id: x.id, type: 'function', function: { name: x.name, arguments: x.args || '{}' } })) });
    for (const x of l) { const t = await runTool(x.name, x.args, ctx); if (t.step) yield { s: t.step }; messages.push({ role: 'tool', tool_call_id: x.id, content: t.text }); got?.push(`${x.name}: ${t.text}`); }
  }
  return { end, text };
}
/* строки JSON: {"s":[инструмент, что нашёл]}, {"d":"кусок текста"}, {"fast":1}, {"log":{...}}, {"end":"stop"} */
export function stream(g, gen) {
  const ac = new AbortController(), enc = new TextEncoder(), it = gen(time(56_000, ac.signal));
  let any = false, shut = false;
  return new Response(new ReadableStream({
    async pull(c) {
      const put = o => c.enqueue(enc.encode(JSON.stringify(o) + '\n'));
      try { const { value, done } = await it.next(); if (done) return c.close(); if (value.d) any = true; put(value); } catch (e) {
        if (shut) return;
        if (!(e instanceof Stop)) console.error('поток:', e.name, e.message);
        if (!any) await g.undo();
        put({ end: any ? 'cut' : 'err', code: e instanceof Stop ? e.code : 'x' }); c.close();
      }
    },
    async cancel() { shut = true; ac.abort(); if (!any) await g.undo(); },
  }), { headers: { 'content-type': 'application/x-ndjson; charset=utf-8', 'cache-control': 'no-store', 'x-ai-left': String(g.left) } });
}
/* длинный разговор: начало сжимаем в несколько строк, чтобы не возить его целиком */
export async function shorten(g, turns, old) {
  const t = turns.map(m => `${m.role === 'user' ? 'Ученик' : 'Feiluna AI'}: ${typeof m.content === 'string' ? m.content.slice(0, 1500) : ''}`).join('\n').slice(0, 16_000);
  const r = await call(NEXT, [{ role: 'system', content: SKILL.sum }, { role: 'user', content: (old ? wrap('раньше', old) + '\n' : '') + wrap('разговор', t) }], { max: 400, signal: AbortSignal.timeout(15_000) });
  if (!r.ok) { await log(r); return ''; }
  const j = await r.json(); await note(g.p.id, 'sum', NEXT, j.usage);
  return String(j.choices?.[0]?.message?.content || '').slice(0, 1600);
}
export { ticket };
