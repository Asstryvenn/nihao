import { createHmac } from 'node:crypto';
import { need, SITE } from './env.js';
import { same } from './session.js';
import { profile, patch } from './db.js';
import { uuid } from './http.js';

/* Polar: продаёт подписку от своего имени, сам списывает и присылает чек. Карту мы не видим.
   Документация: https://polar.sh/docs/api-reference/2026-10 */
const DAY = 864e5, GRACE = 3, V = '2026-10';
export const TRIAL = 3;
export const polarTest = () => process.env.POLAR_SANDBOX === '1';
const IDS = () => ({ month: process.env.POLAR_PRODUCT_MONTH, year: process.env.POLAR_PRODUCT_YEAR });
export const polarOn = () => !!(process.env.POLAR_ACCESS_TOKEN && process.env.POLAR_WEBHOOK_SECRET && IDS().month && IDS().year);
/* номер подписки храним с приставкой, чтобы не спутать с привязанной картой Freedom Pay */
const PRE = 'polar:';
export const isPolar = p => !!p?.pay_sub_id?.startsWith(PRE);
const idOf = p => p.pay_sub_id.slice(PRE.length);

const HOST = () => process.env.POLAR_URL || (polarTest() ? 'https://sandbox-api.polar.sh' : 'https://api.polar.sh');
async function call(method, path, b) {
  const r = await fetch(`${HOST()}/v1/${path}`, { method, signal: AbortSignal.timeout(8000), headers: { authorization: `Bearer ${need('POLAR_ACCESS_TOKEN')}`, 'polar-version': V, ...(b ? { 'content-type': 'application/json' } : {}) }, body: b && JSON.stringify(b) });
  if (r.ok) return r.json();
  const e = new Error(`Polar ответил ${r.status} на ${method} ${path.split('/')[0]}: ${(await r.text()).slice(0, 200)}`);
  e.status = r.status; throw e;
}

/* цены берём у Polar, чтобы на сайте и на странице оплаты стояло одно и то же. В центах */
let at = 0, val = null;
export async function polarPrice() {
  if (!polarOn()) return null;
  if (Date.now() - at < 6e5) return val;
  at = Date.now();
  try {
    const f = async (id, k) => {
      const x = await call('GET', 'products/' + id), c = (x.prices || []).find(p => p.amount_type === 'fixed' && p.price_currency === 'usd' && !p.is_archived);
      if (!c || x.is_archived || x.recurring_interval !== k || (x.recurring_interval_count || 1) !== 1) throw new Error(`Polar: товар ${k} не подходит, нужна подписка на один период с ценой в долларах`);
      return c.price_amount;
    };
    const [month, year] = await Promise.all([f(IDS().month, 'month'), f(IDS().year, 'year')]);
    val = { month, year };
  } catch (e) { console.error(e); at = Date.now() - 54e4; }
  return val;
}
/* бесплатные дни до первого списания. Подаренное время не сгорает: пробный срок не короче остатка */
export const freeDays = (p, plan) => Math.min(730, Math.max(p.pay_amount ? 0 : TRIAL, plan.until && !plan.sub ? Math.ceil((Date.parse(plan.until) - Date.now()) / DAY) : 0));

export const polarCheckout = async (p, period, days, lang) => (await call('POST', 'checkouts/', {
  products: [IDS()[period]], external_customer_id: p.id, locale: lang === 'ru' ? 'ru' : lang === 'kk' ? 'kk' : 'en',
  ...(days > 0 ? { trial_interval: 'day', trial_interval_count: days } : { allow_trial: false }),
  success_url: SITE() + '/api/billing/back/polar', return_url: SITE() + '/#pricing',
})).url;
/* страница Polar, где человек меняет карту и берёт чеки */
export const polarPortal = async p => (await call('POST', 'customer-sessions/', { external_customer_id: p.id, return_url: SITE() + '/#pricing' })).customer_portal_url;

const iso = t => new Date(t).toISOString();
/* Переносим состояние подписки в профиль. Можно звать сколько угодно раз и в любом порядке */
async function apply(p, s) {
  const period = Object.entries(IDS()).find(x => x[1] === s.product_id)?.[0], mine = PRE + s.id;
  if (!period) return 'other';
  if (s.status === 'active' || s.status === 'trialing') {
    const next = (s.status === 'trialing' && s.trial_end) || s.current_period_end, on = !s.cancel_at_period_end;
    await patch(p.id, { plan: 'pro', plan_period: period, pay_sub_id: mine, pay_next: iso(next), pay_renew: on, pay_tries: 0, pay_amount: s.amount, plan_expires_at: iso(Date.parse(next) + (on ? GRACE * DAY : 0)), plan_at: iso(Date.now()) });
    return 'on';
  }
  if (p.pay_sub_id !== mine) return 'old';
  if (s.status === 'incomplete') return 'wait';
  /* карта не прошла: Polar пробует ещё, у человека три дня запаса */
  if (s.status === 'past_due') { await patch(p.id, { pay_tries: 1, plan_expires_at: iso((Date.parse(s.past_due_at) || Date.now()) + GRACE * DAY) }); return 'late'; }
  await patch(p.id, { plan: 'free', plan_period: null, plan_expires_at: null, pay_sub_id: null, pay_next: null, pay_renew: false, pay_tries: 0 });
  return 'off';
}
/* Уведомлению верим только в том, что «что-то изменилось», а само состояние спрашиваем у Polar */
export async function polarSub(id) {
  const s = await call('GET', 'subscriptions/' + id), u = uuid(s.customer?.external_id), p = u && (await profile(u));
  return p ? apply(p, s) : 'unknown';
}
export const polarSync = p => polarSub(idOf(p));
/* человек вернулся со страницы оплаты раньше уведомления */
export async function polarFind(p) {
  let r;
  try { r = await call('GET', `customers/external/${p.id}/state`); } catch (e) { if (e.status === 404) return 'none'; throw e; }
  for (const s of r.active_subscriptions || []) if ((await apply(p, s)) === 'on') return 'on';
  return 'none';
}
export const polarRenew = async (p, on) => apply(p, await call('PATCH', 'subscriptions/' + idOf(p), { cancel_at_period_end: !on }));
/* остановить сразу: удаляют аккаунт или владелец выключил Pro. Уже закончилась, значит всё в порядке */
export async function polarStop(p) {
  if (!isPolar(p)) return;
  try { await call('DELETE', 'subscriptions/' + idOf(p)); } catch (e) { if (e.status !== 403 && e.status !== 404) throw e; }
}

/* подпись Standard Webhooks: HMAC-SHA256 от «номер.время.тело», ключ идёт после whsec_ */
export function polarSigned(h, t) {
  const id = h.get('webhook-id') || '', ts = h.get('webhook-timestamp') || '';
  if (!id || !/^\d+$/.test(ts) || Math.abs(Date.now() / 1000 - ts) > 300) return false;
  const k = createHmac('sha256', Buffer.from(need('POLAR_WEBHOOK_SECRET').replace(/^whsec_/, ''), 'base64')).update(`${id}.${ts}.${t}`).digest('base64');
  return (h.get('webhook-signature') || '').split(' ').some(x => x.startsWith('v1,') && same(k, x.slice(3)));
}
