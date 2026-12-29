import { createHmac } from 'node:crypto';
import { route, json, body } from '@/lib/http.js';
import { admin } from '@/lib/db.js';
import { need } from '@/lib/env.js';
import { ipOf, over } from '@/lib/limit.js';

/* Счётчик посещений. Адрес и имя не храним: vid это отпечаток, который каждый день другой, по нему человека не найти */
const K = ['view', 'time', 'tap', 'film', 'err'], BOT = /bot|crawl|spider|slurp|preview|lighthouse|headless|curl|wget|python/i;
const cut = (v, n) => String(v ?? '').replace(/[\u0000-\u001f\u007f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
/* почта, длинные числа и ключи в подпись кнопки попасть не должны */
const clean = v => cut(v, 200).replace(/\S+@\S+/g, '…').replace(/\d{6,}/g, '…').slice(0, 60);
const num = (v, max) => Math.min(max, Math.max(0, Math.round(+v) || 0));
const browser = u => (/instagram/i.test(u) ? 'Instagram' : /telegram/i.test(u) ? 'Telegram' : /tiktok|musical_ly|bytedance/i.test(u) ? 'TikTok' : /yabrowser/i.test(u) ? 'Yandex' : /edg/i.test(u) ? 'Edge' : /opr\/|opera/i.test(u) ? 'Opera' : /samsungbrowser/i.test(u) ? 'Samsung' : /firefox|fxios/i.test(u) ? 'Firefox' : /chrome|crios/i.test(u) ? 'Chrome' : /safari/i.test(u) ? 'Safari' : '');
const device = u => (/ipad|tablet|android(?!.*mobile)/i.test(u) ? 'tablet' : /mobi|iphone|android/i.test(u) ? 'phone' : 'desktop');

export const POST = route(async req => {
  const u = req.headers.get('user-agent') || '', no = () => json({ ok: true });
  if (!u || BOT.test(u) || req.headers.get('sec-gpc') === '1' || req.headers.get('dnt') === '1') return no();
  const b = await body(req, 24_000), sid = /^[a-z0-9]{8,20}$/.test(b.s || '') ? b.s : '';
  if (!sid || !Array.isArray(b.e) || !b.e.length) return no();
  const ip = ipOf(req);
  if (await over('ev:' + ip, 400, 3600)) return no();
  const vid = createHmac('sha256', need('SESSION_SECRET')).update(`v:${new Date().toISOString().slice(0, 10)}:${ip}:${u}`).digest('hex').slice(0, 16);
  const base = { sid, vid, src: cut(b.src, 40).toLowerCase(), lang: ['en', 'ru', 'kk'].includes(b.lang) ? b.lang : '', dev: device(u), br: browser(u), cc: /^[A-Z]{2}$/.test(req.headers.get('x-vercel-ip-country') || '') ? req.headers.get('x-vercel-ip-country') : '', acc: b.acc === true };
  const rows = b.e.slice(0, 60).filter(x => x && K.includes(x.k) && /^[\w/:.-]{1,80}$/.test(x.p || '')).map(x => ({
    ...base, k: x.k, p: x.p, a: cut(x.a, 60), l: clean(x.l), ms: num(x.ms, 36e5), sc: num(x.sc, 100),
    /* пачка приходит раз в несколько секунд, время события считаем назад от прихода */
    at: new Date(Date.now() - num(x.t, 6e5)).toISOString(),
  }));
  if (!rows.length) return no();
  const { error } = await admin().from('visits').insert(rows);
  if (error) console.error('visits:', error.message);
  return no();
});
