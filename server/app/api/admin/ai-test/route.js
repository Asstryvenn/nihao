import { json, fail } from '@/lib/http.js';
import { guard } from '@/lib/admin.js';
import { over } from '@/lib/limit.js';
import { settings } from '@/lib/settings.js';
import { aiOn, modelOf, call, note } from '@/lib/ai.js';

const WHY = { 401: 'Ключ не подходит', 403: 'У ключа нет доступа к модели', 404: 'Модель не найдена', 429: 'Нет денег на счёте OpenAI или превышен лимит' };
export const POST = guard(async (req, ctx) => {
  if (!aiOn()) return fail('Не задан ключ', 503);
  if (await over('aitest:' + ctx.me.id, 10, 600)) return fail('Подожди пару минут', 429);
  const model = modelOf(await settings(true)), t = Date.now();
  const r = await call(model, [{ role: 'user', content: 'Ответь одним словом: работает' }], 20, { signal: AbortSignal.timeout(20_000) });
  if (!r.ok) { console.error('openai test', r.status, (await r.text()).slice(0, 300)); return fail(WHY[r.status] || `OpenAI ответил ${r.status}`, 502); }
  const j = await r.json(), u = j.usage || {};
  await note(ctx.me.id, 'test', model, u.prompt_tokens || 0, u.completion_tokens || 0);
  return json({ model, ms: Date.now() - t, text: String(j.choices?.[0]?.message?.content || '').slice(0, 80) });
});
