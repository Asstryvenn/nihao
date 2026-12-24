import { route, json, fail, body } from '@/lib/http.js';
import { me } from '@/lib/session.js';
import { SITE } from '@/lib/env.js';
import { over } from '@/lib/limit.js';
import { planOf } from '@/lib/plan.js';
import { PLANS, payOn, polar } from '@/lib/polar.js';

export const POST = route(async req => {
  const p = await me(), { plan } = await body(req, 2000);
  if (!p) return fail('Нужен вход', 401);
  if (!Object.hasOwn(PLANS, plan)) return fail('Нет такого тарифа');
  if (!payOn()) return fail('Оплату ещё не подключили', 503, { code: 'off' });
  if ((await planOf(p)).sub) return fail('Подписка уже есть', 409, { code: 'have' });
  if (await over('pay:' + p.id, 10, 3600)) return fail('Слишком много попыток. Попробуй позже', 429);
  /* цену и товар берём у себя, из браузера приходит только название тарифа */
  const r = await polar('POST', '/v1/checkouts/', { products: [process.env[PLANS[plan][0]]], external_customer_id: p.id, customer_email: p.email, metadata: { uid: p.id }, success_url: SITE() + '/?paid=1#pricing', return_url: SITE() + '/#pricing' });
  return json({ url: r.url });
});
