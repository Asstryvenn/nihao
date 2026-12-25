import { settings } from './settings.js';

export const owner = p => !!p && (p.role === 'admin' || (p.email_verified && (process.env.ADMIN_EMAILS || '').toLowerCase().split(/[\s,;]+/).filter(Boolean).includes(p.email.toLowerCase())));
const DAY = 864e5;
/* Тариф считает только сервер. Подарок: 30 дней от 1 января или от регистрации, что позже */
export async function planOf(p) {
  const t = Date.now(), g = (await settings()).gift, from = Date.parse(g.from), made = Date.parse(p.created_at) || t;
  const paid = p.plan === 'pro' && (!p.plan_expires_at || Date.parse(p.plan_expires_at) > t);
  const gift = g.on && made < Date.parse(g.to) + DAY ? Math.max(from, made) + g.days * DAY : 0;
  /* у подписки показываем день следующего списания, а не конец запаса */
  const sub = !!(paid && p.pay_sub_id);
  return {
    pro: paid || gift > t || owner(p), paid, period: paid ? p.plan_period || null : null, sub, renew: sub && !!p.pay_renew, amount: sub ? p.pay_amount || null : null,
    until: paid ? (sub && p.pay_next) || p.plan_expires_at || null : gift > t ? new Date(gift).toISOString() : null, gift: !paid && gift > t,
  };
}
