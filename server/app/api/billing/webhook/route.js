import { raw } from '@/lib/http.js';
import { payKeys, signed } from '@/lib/freedom.js';
import { order, paid, failed } from '@/lib/billing.js';

const say = (s, status, note = '') => Response.json({ pg_status: s, ...(note ? { pg_description: note } : {}) }, { status });
/* Единственный вход для уведомлений об оплате. Верим только подписи Freedom Pay */
export async function POST(req) {
  if (!payKeys()) return say('error', 503);
  const t = await raw(req, 100_000), u = new URL(req.url);
  const o = Object.fromEntries([...u.searchParams, ...new URLSearchParams(t || '')]);
  if (!t || !signed(u.pathname.split('/').at(-1), o)) return say('error', 403);
  try {
    const x = await order(String(o.pg_order_id || '').slice(0, 50));
    if (o.pg_result !== '1') { if (x?.kind === 'renew') await failed(x.id); return say('ok', 200); }
    /* не наш заказ, другая сумма или валюта: отказываемся, деньги вернутся человеку */
    if (!x || +o.pg_amount !== x.amount || o.pg_currency !== 'KZT') return say('rejected', 200, 'order');
    const r = await paid(x.id, o.pg_payment_id, x.kind === 'first' ? o.pg_recurring_profile_id || '' : '');
    return r === 'unknown' || r === 'double' ? say('rejected', 200, r) : say('ok', 200);
  } catch (e) { console.error(e); return say('error', 500); }
}
