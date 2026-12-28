import { route, json, fail, body } from '@/lib/http.js';
import { me } from '@/lib/session.js';
import { patch } from '@/lib/db.js';
import { planOf } from '@/lib/plan.js';
import { GRACE } from '@/lib/billing.js';
import { isPolar, polarRenew } from '@/lib/polar.js';

/* Отмена и возврат подписки. Pro остаётся до конца оплаченного срока, списаний больше нет */
export const POST = route(async req => {
  const p = await me(), { on } = await body(req, 500);
  if (!p) return fail('Нужен вход', 401);
  if (typeof on !== 'boolean') return fail('Неверный запрос');
  if (!(await planOf(p)).sub) return fail('Подписки нет', 404);
  if (isPolar(p)) { try { await polarRenew(p, on); } catch (e) { console.error(e); return fail('Платёжный сервис не ответил. Попробуй позже', 502); } return json({ ok: true }); }
  await patch(p.id, { pay_renew: on, plan_expires_at: new Date(Date.parse(p.pay_next) + (on ? GRACE * 864e5 : 0)).toISOString() });
  return json({ ok: true });
});
