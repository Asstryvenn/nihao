import { json, fail, body, uuid } from '@/lib/http.js';
import { admin, ok, profile, patch } from '@/lib/db.js';
import { guard, log } from '@/lib/admin.js';
import { owner, planOf } from '@/lib/plan.js';
import { polarStop } from '@/lib/polar.js';

const find = async ctx => { const id = uuid((await ctx.params).id); return id ? profile(id) : null; };
const root = p => owner({ ...p, role: 'user' });
/* профиль без паролей, кодов и текстов эссе: только то, что нужно для поддержки */
export const GET = guard(async (req, ctx) => {
  const p = await find(ctx);
  if (!p) return fail('Нет такого человека', 404);
  const db = admin(), un = ok(await db.from('saved_unis').select('name,deadline').eq('user_id', p.id).limit(50)), ai = (await db.from('ai_usage').select('cost').eq('user_id', p.id).limit(1000)).data || [];
  return json({ unis: un, ai: ai.length, cost: ai.reduce((n, x) => n + +x.cost, 0), telegram: !!p.telegram_chat_id });
});
export const PATCH = guard(async (req, ctx) => {
  const p = await find(ctx), b = await body(req, 2000), v = {};
  if (!p) return fail('Нет такого человека', 404);
  if (b.role !== undefined) {
    if (!['user', 'admin'].includes(b.role)) return fail('Нет такой роли');
    if (p.id === ctx.me.id) return fail('Свою роль поменять нельзя');
    v.role = b.role;
  }
  if (b.blocked !== undefined) {
    if (typeof b.blocked !== 'boolean') return fail('Неверный запрос');
    if (p.id === ctx.me.id || root(p)) return fail('Владельца заблокировать нельзя');
    v.blocked = b.blocked;
    if (b.blocked) Object.assign(v, { session_from: new Date().toISOString(), notify_email: false, notify_telegram: false });
  }
  if (b.days !== undefined) {
    const n = Math.round(+b.days);
    if (!(n >= 0 && n <= 730)) return fail('От 0 до 730 дней');
    if (n && (await planOf(p)).sub) return fail('У человека платная подписка. Сначала выключи Pro');
    try { await polarStop(p); } catch (e) { console.error(e); return fail('Polar не ответил, подписка не отменена. Попробуй позже', 502); }
    if (p.pay_sub_id) Object.assign(v, { pay_sub_id: null, pay_renew: false, pay_next: null });
    Object.assign(v, n ? { plan: 'pro', plan_period: 'admin', plan_expires_at: new Date(Date.now() + n * 864e5).toISOString() } : { plan: 'free', plan_period: null, plan_expires_at: null });
  }
  if (!Object.keys(v).length) return fail('Нечего менять');
  await patch(p.id, v);
  await log(ctx.me, 'user', p.id, Object.fromEntries(Object.entries(v).filter(([k]) => k !== 'session_from')));
  return json({ ok: true });
}, 1);
export const DELETE = guard(async (req, ctx) => {
  const p = await find(ctx);
  if (!p) return fail('Нет такого человека', 404);
  if (p.id === ctx.me.id || root(p)) return fail('Владельца удалить нельзя');
  try { await polarStop(p); } catch (e) { console.error(e); return fail('Polar не ответил, подписка не отменена. Попробуй позже', 502); }
  ok(await admin().auth.admin.deleteUser(p.id));
  await log(ctx.me, 'delete', p.id);
  return json({ ok: true });
}, 1);
