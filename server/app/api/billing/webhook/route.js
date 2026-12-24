import { admin, ok, profile, patch } from '@/lib/db.js';
import { raw, uuid } from '@/lib/http.js';
import { payOn, periodOf, signed } from '@/lib/polar.js';

const say = (s, t) => new Response(t, { status: s });
/* Единственное место, где включается оплаченный Pro. Верим только подписи Polar */
export async function POST(req) {
  if (!payOn()) return say(503, 'off');
  const t = await raw(req, 300_000);
  if (t == null || !signed(req.headers, t)) return say(403, 'signature');
  try {
    const id = req.headers.get('webhook-id'), e = JSON.parse(t), d = e.data || {}, db = admin();
    if (!String(e.type).startsWith('subscription.')) return say(202, 'skip');
    if (ok(await db.from('billing_events').select('id').eq('id', id).maybeSingle())) return say(200, 'again');
    const period = periodOf(d.product_id), uid = uuid(d.customer?.external_id) || uuid(d.metadata?.uid), p = period && uid && (await profile(uid));
    if (!p) return say(202, 'unknown');
    /* события приходят не по порядку: старое не должно затереть новое */
    const at = Date.parse(d.modified_at || d.created_at || e.timestamp) || Date.now(), late = p.pay_sub_id === d.id && p.plan_at && Date.parse(p.plan_at) > at;
    if (!late) {
      const till = Date.parse(d.current_period_end || d.ends_at || '');
      if (['active', 'trialing', 'past_due'].includes(d.status) && e.type !== 'subscription.revoked') {
        /* два дня запаса, чтобы продление успело дойти */
        await patch(uid, { plan: 'pro', plan_period: period, plan_expires_at: new Date((till || at + 31 * 864e5) + (d.cancel_at_period_end ? 0 : 2 * 864e5)).toISOString(), plan_at: new Date(at).toISOString(), pay_sub_id: d.id, pay_customer_id: d.customer_id || d.customer?.id || null });
      } else if (p.pay_sub_id === d.id && (e.type === 'subscription.revoked' || ['canceled', 'unpaid'].includes(d.status))) {
        await patch(uid, { plan: 'free', plan_period: null, plan_expires_at: null, plan_at: new Date(at).toISOString(), pay_sub_id: null });
      }
    }
    await db.from('billing_events').upsert({ id, type: String(e.type).slice(0, 60) });
    return say(200, 'ok');
  } catch (e) { console.error(e); return say(500, 'later'); }
}
