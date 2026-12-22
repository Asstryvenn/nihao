import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { need } from './env.js';

const mac = s => createHmac('sha256', need('SESSION_SECRET')).update(s).digest('base64url');
export const same = (a, b) => {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
};
export const seal = (o, sec) => {
  const b = Buffer.from(JSON.stringify({ ...o, exp: Math.floor(Date.now() / 1000) + sec })).toString('base64url');
  return b + '.' + mac(b);
};
export const open = t => {
  const [b, s] = String(t || '').split('.');
  if (!b || !s || !same(mac(b), s)) return null;
  try {
    const o = JSON.parse(Buffer.from(b, 'base64url'));
    return o.exp > Date.now() / 1000 ? o : null;
  } catch { return null; }
};

const base = { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production' && !process.env.INSECURE_COOKIES, path: '/' };
const DAY = 86400;
/* nihao_pre: пароль верный, ждём код. nihao_s: человек вошёл */
export const setPre = async (uid, purpose) => (await cookies()).set('nihao_pre', seal({ uid, purpose, k: 'pre' }, 900), { ...base, maxAge: 900 });
export const setSession = async uid => {
  const c = await cookies();
  c.set('nihao_s', seal({ uid, k: 's' }, 30 * DAY), { ...base, maxAge: 30 * DAY });
  c.delete('nihao_pre');
};
export const clear = async () => { const c = await cookies(); c.delete('nihao_s'); c.delete('nihao_pre'); };
export const pre = async () => { const o = open((await cookies()).get('nihao_pre')?.value); return o?.k === 'pre' ? o : null; };
export const user = async () => { const o = open((await cookies()).get('nihao_s')?.value); return o?.k === 's' ? o.uid : null; };
