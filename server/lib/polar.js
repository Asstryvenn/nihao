import { createHmac } from 'node:crypto';
import { need } from './env.js';
import { same } from './session.js';

/* Оплата через Polar: он продавец, сам считает налоги и хранит карты. Мы карт не видим */
export const PLANS = { pro_monthly: ['POLAR_PRODUCT_MONTHLY', 'month'], pro_yearly: ['POLAR_PRODUCT_YEARLY', 'year'] };
export const payOn = () => ['POLAR_ACCESS_TOKEN', 'POLAR_WEBHOOK_SECRET', 'POLAR_PRODUCT_MONTHLY', 'POLAR_PRODUCT_YEARLY'].every(k => process.env[k]);
export const periodOf = id => Object.values(PLANS).find(([k]) => id && process.env[k] === id)?.[1] || '';
const URL0 = () => process.env.POLAR_URL || (process.env.POLAR_SERVER === 'sandbox' ? 'https://sandbox-api.polar.sh' : 'https://api.polar.sh');
export async function polar(method, path, o) {
  const r = await fetch(URL0() + path, { method, signal: AbortSignal.timeout(15_000), headers: { authorization: `Bearer ${need('POLAR_ACCESS_TOKEN')}`, 'polar-version': '2026-10', 'content-type': 'application/json' }, body: o && JSON.stringify(o) });
  if (!r.ok) { const e = new Error(`Polar ответил ${r.status}: ${(await r.text()).slice(0, 200)}`); e.status = r.status; throw e; }
  return r.json().catch(() => ({}));
}
/* подпись Standard Webhooks. У старых секретов ключом служит вся строка, у новых то, что после whsec_ */
export function signed(h, raw) {
  const id = h.get('webhook-id') || '', ts = h.get('webhook-timestamp') || '', sig = (h.get('webhook-signature') || '').split(' ').map(x => x.split(',')).filter(x => x[0] === 'v1').map(x => x[1] || ''), sec = need('POLAR_WEBHOOK_SECRET');
  if (!id || !/^\d+$/.test(ts) || Math.abs(Date.now() / 1000 - +ts) > 300) return false;
  const keys = [Buffer.from(sec), ...(sec.startsWith('whsec_') ? [Buffer.from(sec.slice(6), 'base64')] : [])];
  return keys.some(k => k.length && sig.some(s => same(createHmac('sha256', k).update(`${id}.${ts}.${raw}`).digest('base64'), s)));
}
