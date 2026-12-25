import { admin, ok, profile, patch } from './db.js';
import { SITE } from './env.js';
import { planOf } from './plan.js';
import { freedom, testOn } from './freedom.js';

const DAY = 864e5;
/* три дня запаса: за это время пробуем списать ещё раз, Pro не пропадает */
export const GRACE = 3, TRIES = 3;
export const hook = () => SITE() + '/api/billing/webhook';
/* плюс месяц или год. 31 января + месяц = 28 февраля */
export const plus = (t, period) => {
  const d = new Date(t), n = d.getUTCDate(); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() + (period === 'year' ? 12 : 1));
  d.setUTCDate(Math.min(n, new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate())); return d;
};
const iso = t => new Date(t).toISOString();
export const order = async id => ok(await admin().from('pay_orders').select('*').eq('id', id).maybeSingle());
const upd = (id, v) => admin().from('pay_orders').update({ ...v, updated_at: iso(Date.now()) }).eq('id', id);

/* Деньги пришли. Можно звать сколько угодно раз: срок записывается в заказ один раз, повтор ничего не прибавит */
export async function paid(id, pay, card = '') {
  let o = await order(id);
  if (!o) return 'unknown';
  const p = o.user_id && (await profile(o.user_id));
  if (!p) return 'unknown';
  if (o.status === 'paid') {
    /* второй платёж за тот же заказ не берём, а опоздавшую карту привязываем */
    if (o.payment_id && pay && o.payment_id !== String(pay)) return 'double';
    if (card && o.kind === 'first' && !o.card && !p.pay_sub_id) { await patch(p.id, sub(o, card, o.till)); ok(await upd(id, { card })); }
    return 'again';
  }
  if (!o.till) {
    const now = Date.now(), pl = await planOf(p), from = o.kind === 'renew' ? Date.parse(p.pay_next) || now : Math.max(now, Date.parse(pl.until) || 0);
    ok(await upd(id, { till: plus(from, o.period).toISOString(), payment_id: String(pay || '') }).is('till', null));
    o = await order(id);
  }
  if (o.payment_id && pay && o.payment_id !== String(pay)) return 'double';
  const v = o.kind === 'renew'
    ? { plan: 'pro', plan_period: o.period, pay_next: o.till, plan_expires_at: iso(Date.parse(o.till) + (p.pay_renew ? GRACE * DAY : 0)), pay_tries: 0 }
    : card ? sub(o, card, o.till) : { plan: 'pro', plan_period: o.period, plan_expires_at: o.till, pay_sub_id: null, pay_next: null, pay_renew: false, pay_tries: 0 };
  await patch(p.id, { ...v, plan_at: iso(Date.now()) });
  ok(await upd(id, { status: 'paid', card: card || null }));
  return 'ok';
}
/* цену запоминаем вместе с картой: новая цена не меняет уже оформленную подписку */
const sub = (o, card, till) => ({ plan: 'pro', plan_period: o.period, plan_expires_at: iso(Date.parse(till) + GRACE * DAY), pay_sub_id: String(card), pay_next: till, pay_renew: true, pay_tries: 0, pay_amount: o.amount });
/* не прошло: деньги не списаны */
export async function failed(id) {
  const o = await order(id);
  if (!o || o.status !== 'new' || o.till) return;
  const r = ok(await upd(id, { status: 'fail' }).eq('status', 'new').select('id'));
  if (!r?.length || o.kind !== 'renew' || !o.user_id) return;
  const p = await profile(o.user_id); if (!p) return;
  const n = (p.pay_tries || 0) + 1;
  await patch(p.id, n >= TRIES ? { pay_tries: n, pay_renew: false, pay_sub_id: null } : { pay_tries: n });
}
/* Сами спрашиваем, чем кончился платёж: уведомление могло не дойти */
export async function settle(o) {
  if (o.status !== 'new') return o.status;
  let a;
  try { a = await freedom('get_status3.php', { pg_order_id: o.id }); } catch (e) {
    /* 11068: такого платежа нет. Страницу оплаты могут открыть и позже, поэтому первый платёж не закрываем */
    if (e.code === '11068' && o.kind === 'renew') { await failed(o.id); return 'fail'; }
    if (e.code !== '11068') console.error(e);
    return 'new';
  }
  if (a.pg_payment_status === 'error') { if (o.kind === 'renew') await failed(o.id); return 'fail'; }
  if (a.pg_payment_status !== 'success' || !a.flat || a.pg_captured === '0' || +a.pg_amount !== o.amount || a.pg_currency !== 'KZT' || +a.pg_refund_amount || +a.pg_revoked_amount) return 'new';
  await paid(o.id, a.pg_payment_id, a.pg_recurring_profile_id || '');
  return 'paid';
}
/* Очередное списание. Номер заказа зависит от даты и попытки, поэтому дважды за один срок не спишем */
export async function renew(p) {
  const db = admin(), open = ok(await db.from('pay_orders').select('*').eq('user_id', p.id).eq('kind', 'renew').eq('status', 'new').limit(1))[0];
  if (open) { const s = await settle(open); if (s !== 'fail') return s; p = await profile(p.id); if (!p?.pay_renew || !p.pay_sub_id) return 'stop'; }
  /* срок давно вышел, человек уже на Free: спустя неделю молча не списываем */
  if (Date.parse(p.pay_next) < Date.now() - (GRACE + 2) * DAY) { await patch(p.id, { pay_renew: false, pay_sub_id: null }); return 'stop'; }
  const id = `r${p.id.replace(/-/g, '')}${p.pay_next.slice(0, 10).replace(/-/g, '')}n${p.pay_tries || 0}`;
  if ((await db.from('pay_orders').insert({ id, user_id: p.id, kind: 'renew', period: p.plan_period, amount: p.pay_amount, test: testOn() })).error) return 'busy';
  let a;
  try {
    a = await freedom('make_recurring_payment', { pg_order_id: id, pg_recurring_profile: p.pay_sub_id, pg_amount: p.pay_amount, pg_description: `Feiluna Pro, ${p.plan_period}`, pg_result_url: hook() });
  } catch (e) {
    console.error(e);
    /* без кода итог неизвестен: завтра спросим статус, а не спишем второй раз */
    if (e.code) { await failed(id); return 'fail'; }
    return 'new';
  }
  await paid(id, a.pg_payment_id);
  return 'paid';
}
