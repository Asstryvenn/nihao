import { json, fail, body } from '@/lib/http.js';
import { admin, ok } from '@/lib/db.js';
import { guard, log } from '@/lib/admin.js';
import { settings, drop } from '@/lib/settings.js';
import { MODELS, NEXT, aiOn, modelOf, deepOf, ftOk } from '@/lib/ai/models.js';
import { payKeys, testOn } from '@/lib/freedom.js';
import { mailOn } from '@/lib/mail.js';
import { polarOn, polarTest, polarPrice } from '@/lib/polar.js';

const int = (v, a, b) => { const n = Math.round(+v); return Number.isFinite(n) && n >= a && n <= b ? n : null; };
const day = v => /^\d{4}-\d\d-\d\d$/.test(v || '') && !isNaN(Date.parse(v));
export const GET = guard(async () => {
  const s = await settings(true);
  /* сами ключи не отдаём, только есть они или нет */
  const sql = !(await admin().from('pay_orders').select('id').limit(1)).error;
  return json({ ...s, models: Object.entries(MODELS).map(([id, m]) => ({ id, ...m })), next: NEXT, live: modelOf(s), live_deep: deepOf(s), key: aiOn(), pays: { key: payKeys(), test: testOn(), sql, ...(polarOn() ? { polar: { test: polarTest(), price: await polarPrice() } } : {}) }, mail: mailOn() });
});
export const PUT = guard(async (req, ctx) => {
  const b = await body(req, 20_000), rows = [];
  if (b.ai) {
    const old = (await settings(true)).ai, has = k => b.ai[k] !== undefined, ft = has('ft') ? String(b.ai.ft || '').trim() : old.ft;
    if (ft && !ftOk(ft)) return fail('ID выглядит так: ft:gpt-4o-mini-2024-07-18:команда:имя:код');
    const m = k => (has(k) ? (MODELS[b.ai[k]] ? b.ai[k] : '') : old[k]), n = (k, a, z) => (has(k) ? int(b.ai[k], a, z) : old[k]);
    const v = { prompt: has('prompt') ? String(b.ai.prompt || '').trim().slice(0, 6000) : old.prompt, model: m('model'), deep_model: m('deep_model'), ft, free: n('free', 0, 200), pro: n('pro', 1, 2000), deep_free: n('deep_free', 0, 100), deep_pro: n('deep_pro', 0, 500), month_usd: n('month_usd', 0, 5000) };
    if ([v.free, v.pro, v.deep_free, v.deep_pro, v.month_usd].includes(null)) return fail('Проверь числа');
    rows.push({ key: 'ai', value: v });
  }
  if (b.gift) {
    const v = { on: b.gift.on === true, from: b.gift.from, to: b.gift.to, days: int(b.gift.days, 1, 365) };
    if (!day(v.from) || !day(v.to) || v.to < v.from || !v.days) return fail('Проверь даты');
    rows.push({ key: 'gift', value: v });
  }
  if (b.pay) {
    const v = { month: int(b.pay.month || 0, 0, 1e6), year: int(b.pay.year || 0, 0, 1e7) };
    if (v.month === null || v.year === null || !v.month !== !v.year) return fail('Проверь цены: нужны обе или ни одной');
    rows.push({ key: 'pay', value: v });
  }
  if (!rows.length) return fail('Нечего менять');
  ok(await admin().from('settings').upsert(rows.map(r => ({ ...r, updated_at: new Date().toISOString() }))));
  drop();
  await log(ctx.me, 'settings', rows.map(r => r.key).join());
  return json({ ok: true });
}, 1);
