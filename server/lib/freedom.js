import { createHash, randomBytes } from 'node:crypto';
import { need } from './env.js';
import { same } from './session.js';

/* Freedom Pay: карту человек вводит на их странице, мы её не видим.
   Правила подписи и запросов: https://docs.freedompay.kz */
export const PLANS = { pro_monthly: 'month', pro_yearly: 'year' };
export const testOn = () => process.env.FREEDOMPAY_TEST === '1';
export const payKeys = () => !!(process.env.FREEDOMPAY_MERCHANT_ID && process.env.FREEDOMPAY_SECRET_KEY);
/* оплата открыта, когда есть ключи и обе цены. В тестовом режиме её видит только владелец, иначе тестовой картой Pro взял бы любой */
export const payOn = (s, boss) => payKeys() && s.pay.month > 0 && s.pay.year > 0 && (!testOn() || !!boss);

/* md5 от «имя скрипта; значения по алфавиту имён; секрет» */
export const sign = (script, o, key = need('FREEDOMPAY_SECRET_KEY')) =>
  createHash('md5').update([script, ...Object.keys(o).filter(k => k !== 'pg_sig').sort().map(k => o[k]), key].join(';')).digest('hex');
export const signed = (script, o) => typeof o.pg_sig === 'string' && same(sign(script, o), o.pg_sig);

const un = s => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').replace(/&(lt|gt|quot|apos|amp);/g, (_, k) => ({ lt: '<', gt: '>', quot: '"', apos: "'", amp: '&' })[k]);
/* верхний уровень ответа. Вложенные блоки (список возвратов) не читаем */
export const xml = t => {
  const m = /<response>([\s\S]*)<\/response>/.exec(t), o = {}; let flat = true;
  if (m) for (const x of m[1].matchAll(/<(pg_\w+)>([\s\S]*?)<\/\1>|<(pg_\w+)\s*\/>/g)) { if (/<pg_/.test(x[2] || '')) { flat = false; continue; } o[x[1] || x[3]] = un((x[2] || '').trim()); }
  return { o, flat };
};
const HOST = () => (process.env.FREEDOMPAY_URL || 'https://api.freedompay.kz').replace(/\/$/, '');
/* Вернёт поля ответа. Отказ банка: e.code. Обрыв связи и чужая подпись: e.code нет, итог неизвестен */
export async function freedom(script, o) {
  const b = { pg_merchant_id: need('FREEDOMPAY_MERCHANT_ID'), pg_salt: randomBytes(12).toString('hex') };
  for (const [k, v] of Object.entries(o)) if (v != null && v !== '') b[k] = String(v);
  b.pg_sig = sign(script, b);
  const r = await fetch(`${HOST()}/${script}`, { method: 'POST', signal: AbortSignal.timeout(25_000), headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(b) });
  const { o: a, flat } = xml(await r.text());
  if (a.pg_status === 'error') { const e = new Error(`Freedom Pay: ${a.pg_error_code} ${String(a.pg_error_description || '').slice(0, 200)}`); e.code = a.pg_error_code || '0'; throw e; }
  if (!r.ok || a.pg_status !== 'ok') throw new Error(`Freedom Pay ответил ${r.status}`);
  /* с вложенными блоками подпись считается иначе, такие ответы бывают только после возврата */
  if (flat && !signed(script, a)) throw new Error('Freedom Pay: подпись ответа не сошлась');
  return { ...a, flat };
}
