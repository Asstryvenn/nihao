import { randomBytes } from 'node:crypto';
import { route, json, fail, body } from '@/lib/http.js';
import { me } from '@/lib/session.js';
import { admin } from '@/lib/db.js';
import { SITE } from '@/lib/env.js';
import { over } from '@/lib/limit.js';
import { planOf, owner, SELL } from '@/lib/plan.js';
import { settings } from '@/lib/settings.js';
import { PLANS, payOn, testOn, freedom } from '@/lib/freedom.js';
import { hook } from '@/lib/billing.js';
import { polarOn, polarTest, polarPrice, polarCheckout, polarPortal, polarSync, isPolar, freeDays } from '@/lib/polar.js';

export const POST = route(async req => {
  const p = await me(), { plan, lang } = await body(req, 2000);
  if (!p) return fail('Нужен вход', 401);
  if (!Object.hasOwn(PLANS, plan)) return fail('Нет такого тарифа');
  const period = PLANS[plan];
  /* есть ключи Polar, значит продаём через него. Freedom Pay остаётся запасным */
  if (SELL() && polarOn()) {
    if (polarTest() && !owner(p)) return fail('Оплату ещё не подключили', 503, { code: 'off' });
    const pl = await planOf(p);
    if (pl.sub) return fail('Подписка уже есть', 409, { code: 'have' });
    if (await over('pay:' + p.id, 10, 3600)) return fail('Слишком много попыток. Попробуй позже', 429);
    try {
      if (!(await polarPrice())) return fail('Оплату ещё не подключили', 503, { code: 'off' });
      /* прошлая подписка ждёт новую карту: ведём менять карту, а не продаём вторую */
      if (isPolar(p)) { const r = await polarSync(p); if (r === 'on') return fail('Подписка уже есть', 409, { code: 'have' }); if (r === 'late') return json({ url: await polarPortal(p) }); }
      return json({ url: await polarCheckout(p, period, freeDays(p, pl), lang) });
    } catch (e) { console.error(e); return fail('Платёжный сервис не ответил. Попробуй позже', 502); }
  }
  const s = await settings(true), amount = s.pay[period];
  if (!SELL() || !payOn(s, owner(p))) return fail('Оплату ещё не подключили', 503, { code: 'off' });
  if ((await planOf(p)).sub) return fail('Подписка уже есть', 409, { code: 'have' });
  if (await over('pay:' + p.id, 10, 3600)) return fail('Слишком много попыток. Попробуй позже', 429);
  /* цену берём у себя, из браузера приходит только название тарифа */
  const id = 'f' + randomBytes(15).toString('hex');
  const { error } = await admin().from('pay_orders').insert({ id, user_id: p.id, kind: 'first', period, amount, test: testOn() });
  if (error) { console.error('pay_orders:', error.message); return fail('Оплату ещё не подключили', 503, { code: 'sql' }); }
  let r;
  try { r = await freedom('init_payment', {
    pg_order_id: id, pg_amount: amount, pg_currency: 'KZT', pg_description: `Feiluna Pro, ${period}`, pg_payment_method: 'bankcard',
    pg_language: { ru: 'ru', kk: 'kz' }[lang] || 'en', pg_user_id: p.id, pg_testing_mode: testOn() ? 1 : '',
    pg_recurring_start: 1, pg_recurring_lifetime: 60,
    pg_result_url: hook(), pg_success_url: SITE() + '/api/billing/back/ok', pg_failure_url: SITE() + '/api/billing/back/no', pg_success_url_method: 'AUTOGET', pg_failure_url_method: 'AUTOGET',
  }); } catch (e) { console.error(e); return fail('Платёжный сервис не ответил. Попробуй позже', 502); }
  return json({ url: r.pg_redirect_url });
});
