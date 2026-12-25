import { createHmac, randomInt } from 'node:crypto';
import { headers } from 'next/headers';
import { admin, ok } from './db.js';
import { need } from './env.js';
import { send, otpMail } from './mail.js';

const hash = (uid, purpose, code) => createHmac('sha256', need('SESSION_SECRET')).update(`${uid}:${purpose}:${code}`).digest('hex');
export const WAIT = 60, LIVE = 600, HOUR_MAX = 6;

/* Язык письма присылает сайт заголовком x-lang, при входе через Google он передаётся явно.
   Возвращает 0, если письмо ушло, иначе сколько секунд подождать */
export async function issue(uid, email, purpose, text = purpose, lang = '') {
  const db = admin(), hour = new Date(Date.now() - 3600e3).toISOString();
  const last = ok(await db.from('otp_codes').select('created_at').eq('user_id', uid).gte('created_at', hour).order('created_at', { ascending: false }));
  if (last.length) {
    const ago = (Date.now() - new Date(last[0].created_at)) / 1000;
    if (ago < WAIT) return Math.ceil(WAIT - ago);
    if (last.length >= HOUR_MAX) return Math.ceil(3600 - (Date.now() - new Date(last.at(-1).created_at)) / 1000);
  }
  const code = String(randomInt(0, 1e6)).padStart(6, '0');
  /* старые коды гасим: работает только последний */
  ok(await db.from('otp_codes').update({ used_at: new Date().toISOString() }).eq('user_id', uid).is('used_at', null));
  const row = ok(await db.from('otp_codes').insert({ user_id: uid, purpose, code_hash: hash(uid, purpose, code), expires_at: new Date(Date.now() + LIVE * 1000).toISOString() }).select('id').single());
  try { await send({ to: email, ...otpMail(code, text, lang || (await headers()).get('x-lang') || 'en'), key: 'otp-' + row.id }); } catch (e) {
    ok(await db.from('otp_codes').delete().eq('id', row.id));
    throw e;
  }
  return 0;
}
/* сколько секунд до нового кода */
export async function left(uid) {
  const r = ok(await admin().from('otp_codes').select('created_at').eq('user_id', uid).gte('created_at', new Date(Date.now() - WAIT * 1000).toISOString()).order('created_at', { ascending: false }));
  return r.length ? Math.max(0, Math.ceil(WAIT - (Date.now() - new Date(r[0].created_at)) / 1000)) : 0;
}
export const check = async (uid, purpose, code) => ok(await admin().rpc('use_otp', { p_user: uid, p_purpose: purpose, p_hash: hash(uid, purpose, code) }));
