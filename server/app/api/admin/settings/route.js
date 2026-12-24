import { json, fail, body } from '@/lib/http.js';
import { admin, ok } from '@/lib/db.js';
import { guard, log } from '@/lib/admin.js';
import { settings, drop } from '@/lib/settings.js';
import { MODELS, NEXT, aiOn, modelOf } from '@/lib/ai.js';
import { payOn } from '@/lib/polar.js';
import { mailOn } from '@/lib/mail.js';

const int = (v, a, b) => { const n = Math.round(+v); return Number.isFinite(n) && n >= a && n <= b ? n : null; };
const day = v => /^\d{4}-\d\d-\d\d$/.test(v || '') && !isNaN(Date.parse(v));
export const GET = guard(async () => {
  const s = await settings(true);
  /* сами ключи не отдаём, только есть они или нет */
  return json({ ...s, models: Object.entries(MODELS).map(([id, m]) => ({ id, ...m })), next: NEXT, live: modelOf(s), key: aiOn(), pay: payOn(), mail: mailOn() });
});
export const PUT = guard(async (req, ctx) => {
  const b = await body(req, 20_000), rows = [];
  if (b.ai) {
    const v = { prompt: String(b.ai.prompt || '').trim().slice(0, 6000), model: MODELS[b.ai.model] ? b.ai.model : '', free: int(b.ai.free, 0, 200), pro: int(b.ai.pro, 1, 2000), month_usd: int(b.ai.month_usd, 0, 5000) };
    if (v.prompt.length < 20) return fail('Промпт слишком короткий');
    if ([v.free, v.pro, v.month_usd].includes(null)) return fail('Проверь числа');
    rows.push({ key: 'ai', value: v });
  }
  if (b.gift) {
    const v = { on: b.gift.on === true, from: b.gift.from, to: b.gift.to, days: int(b.gift.days, 1, 365) };
    if (!day(v.from) || !day(v.to) || v.to < v.from || !v.days) return fail('Проверь даты');
    rows.push({ key: 'gift', value: v });
  }
  if (!rows.length) return fail('Нечего менять');
  ok(await admin().from('settings').upsert(rows.map(r => ({ ...r, updated_at: new Date().toISOString() }))));
  drop();
  await log(ctx.me, 'settings', rows.map(r => r.key).join());
  return json({ ok: true });
}, 1);
