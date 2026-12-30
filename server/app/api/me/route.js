import { route, json, fail, body } from '@/lib/http.js';
import { admin, ok, patch } from '@/lib/db.js';
import { me, sudo, clear } from '@/lib/session.js';
import { planOf, owner, SELL } from '@/lib/plan.js';
import { LIMITS, used } from '@/lib/use.js';
import { aiOn } from '@/lib/ai/models.js';
import { settings } from '@/lib/settings.js';
import { payOn } from '@/lib/freedom.js';
import { polarOn, polarTest, polarStop, freeDays } from '@/lib/polar.js';

const FLAGS = ['notify_email', 'notify_telegram', 'notify_plan'];
/* отметка о заходе, не чаще раза в 10 минут. Без новых колонок в базе просто пропускаем */
const seen = async p => {
  if (p.last_seen === undefined || Date.now() - Date.parse(p.last_seen || 0) < 6e5) return;
  const t = new Date().toISOString(), db = admin();
  await Promise.all([db.from('profiles').update({ last_seen: t }).eq('id', p.id), db.from('activity').upsert({ user_id: p.id, day: t.slice(0, 10) })]);
};
export const GET = route(async () => {
  const p = await me();
  if (!p) return fail('Нужен вход', 401);
  await seen(p);
  const plan = await planOf(p), s = await settings();
  return json({ fresh: Date.now() - Date.parse(p.created_at) < 36e5, email: p.email, name: p.name, data: p.data, telegram: p.telegram_chat_id ? { on: true, username: p.telegram_username } : { on: false }, ...Object.fromEntries(FLAGS.map(k => [k, p[k]])), admin: owner(p), plan, pay: SELL() && (polarOn() ? !polarTest() || owner(p) : payOn(s, owner(p))), ...(SELL() && polarOn() && !plan.sub ? { free: freeDays(p, plan) } : {}), ai: { on: aiOn(), max: plan.full ? s.ai.pro : s.ai.free, deep: plan.full ? s.ai.deep_pro : s.ai.deep_free }, limits: LIMITS, use: plan.pro ? {} : await used(p.id) });
});
export const PATCH = route(async req => {
  const p = await me();
  if (!p) return fail('Нужен вход', 401);
  /* меняются только эти поля: роль, тариф и почту отсюда поменять нельзя */
  const b = await body(req, 1_500_000), v = {};
  for (const k of FLAGS) if (typeof b[k] === 'boolean') v[k] = b[k];
  if (typeof b.name === 'string') v.name = b.name.trim().slice(0, 40);
  if (b.data && typeof b.data === 'object' && !Array.isArray(b.data)) v.data = b.data;
  if (!Object.keys(v).length) return fail('Нечего менять');
  await patch(p.id, v);
  return json({ ok: true });
});
export const DELETE = route(async () => {
  const p = await me();
  if (!p) return fail('Нужен вход', 401);
  if (!(await sudo(p.id))) return fail('Подтверди кодом из письма', 403, { code: 'sudo' });
  /* Freedom Pay без профиля больше не спишем: списываем мы сами. А Polar списывает сам, его останавливаем первым */
  try { await polarStop(p); } catch (e) { console.error(e); return fail('Не получилось отменить подписку. Попробуй позже', 502); }
  ok(await admin().auth.admin.deleteUser(p.id));
  await clear();
  return json({ ok: true });
});
