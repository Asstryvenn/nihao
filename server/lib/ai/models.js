import { need } from '@/lib/env.js';
import { admin, ok } from '@/lib/db.js';

/* Цена в долларах за миллион токенов: вход, вход из кэша, выход. end: день, когда OpenAI выключает модель.
   Источник: developers.openai.com/api/docs, страницы models, pricing и deprecations, сверено 25 декабря 2026 */
export const MODELS = {
  'gpt-6-luna': { in: 0.1, hit: 0.01, out: 0.5, effort: 'none', tools: 1 },
  'gpt-6.1-terra': { in: 1, hit: 0.05, out: 5, effort: 'low' },
  'gpt-4o-mini': { in: 0.15, hit: 0.075, out: 0.6, end: '2027-01-14', tools: 1 },
  'gpt-4o': { in: 2.5, hit: 1.25, out: 10, end: '2027-01-14', tools: 1 },
};
export const NEXT = 'gpt-6-luna', DEEP = 'gpt-6.1-terra';
/* дообученные модели живут, пока жива их основа */
const FT = {
  'gpt-4.1-2025-04-14': { in: 3, hit: 3, out: 12 },
  'gpt-4.1-mini-2025-04-14': { in: 0.8, hit: 0.8, out: 3.2, end: '2027-01-14' },
  'gpt-4o-2024-08-06': { in: 3.75, hit: 3.75, out: 15, end: '2027-01-14' },
  'gpt-4o-mini-2024-07-18': { in: 0.3, hit: 0.3, out: 1.2, end: '2027-01-14' },
};
export const ftOk = v => { const m = /^ft:([\w.-]+):[\w.-]*:[\w.-]*:[\w.-]+$/.exec(String(v || '')); return m && FT[m[1]] ? m[1] : ''; };
const info = m => MODELS[m] || { ...FT[ftOk(m)], tools: 1, ft: 1 };
const dead = m => !!info(m).end && Date.now() >= Date.parse(info(m).end) - 864e5;
export const aiOn = () => !!process.env.OPENAI_API_KEY;
const first = (a, alt) => { const m = a.find(x => MODELS[x]); return dead(m) ? alt : m; };
/* своя дообученная модель из админки включается сразу для всего сайта. Выключенную OpenAI модель сами меняем на замену */
export const ftOf = s => (ftOk(s.ai.ft) && !dead(s.ai.ft) ? s.ai.ft : '');
export const modelOf = s => ftOf(s) || first([s.ai.model, process.env.OPENAI_MODEL, NEXT], NEXT);
export const deepOf = s => ftOf(s) || first([s.ai.deep_model, process.env.OPENAI_DEEP_MODEL, DEEP], DEEP);
/* модель, которая умеет звать инструменты */
export const handsOf = s => (info(modelOf(s)).tools ? modelOf(s) : NEXT);
export const costOf = (m, u) => { const p = info(m), c = u.prompt_tokens_details?.cached_tokens || 0; return +((((u.prompt_tokens || 0) - c) * p.in + c * p.hit + (u.completion_tokens || 0) * p.out) / 1e6).toFixed(6); };

/* один запрос к OpenAI. Ключ живёт только здесь. store:false: переписку у себя OpenAI не сохраняет */
export const call = (model, messages, { max = 1000, tools, choice, schema, stream, signal, effort } = {}) => {
  const e = info(model).effort;
  return fetch((process.env.OPENAI_URL || 'https://api.openai.com') + '/v1/chat/completions', {
    method: 'POST', signal,
    headers: { authorization: `Bearer ${need('OPENAI_API_KEY')}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      model, messages, max_completion_tokens: max, store: false,
      ...(e ? { reasoning_effort: e === 'none' ? e : effort || e } : {}),
      ...(tools?.length ? { tools, ...(choice ? { tool_choice: choice } : {}) } : {}),
      ...(schema ? { response_format: { type: 'json_schema', json_schema: { name: schema.name, strict: true, schema: schema.json } } } : {}),
      ...(stream ? { stream: true, stream_options: { include_usage: true } } : {}),
    }),
  });
};
/* большая или дообученная модель не ответила: отвечаем обычной, сайт не падает */
export const callSafe = async (model, messages, o) => {
  let r = await call(model, messages, o), m = model;
  if (!r.ok && r.status !== 401 && m !== NEXT) {
    console.error('openai', m, r.status, (await r.text().catch(() => '')).slice(0, 200));
    m = NEXT; r = await call(m, messages, { ...o, max: Math.min(o.max || 1000, 3000) });
  }
  return { r, model: m };
};

export const note = async (user_id, task, model, u = {}) => {
  try { ok(await admin().from('ai_usage').insert({ user_id, task, model, tokens_in: u.prompt_tokens || 0, tokens_out: u.completion_tokens || 0, cost: costOf(model, u) })); } catch (e) { console.error('ai_usage:', e.message); }
};
let at = 0, sum = 0;
/* сколько потрачено за месяц, помним 30 секунд. null: таблиц ещё нет */
export async function spent() {
  if (Date.now() - at < 30_000) return sum;
  const { data, error } = await admin().rpc('ai_spent');
  if (error) return null;
  at = Date.now();
  return (sum = +data || 0);
}
