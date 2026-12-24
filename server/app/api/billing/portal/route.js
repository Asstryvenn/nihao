import { route, json, fail } from '@/lib/http.js';
import { me } from '@/lib/session.js';
import { SITE } from '@/lib/env.js';
import { payOn, polar } from '@/lib/polar.js';

/* Кабинет Polar: отмена, карта, чеки. Открыть можно только свой */
export const POST = route(async () => {
  const p = await me();
  if (!p) return fail('Нужен вход', 401);
  if (!payOn() || !p.pay_customer_id) return fail('Подписки нет', 404);
  const r = await polar('POST', '/v1/customer-sessions/', { external_customer_id: p.id, return_url: SITE() + '/#pricing' });
  return json({ url: r.customer_portal_url });
});
