import { createHmac } from 'node:crypto';
import { route, json, fail, body, mail, esc } from '@/lib/http.js';
import { admin, ok } from '@/lib/db.js';
import { need } from '@/lib/env.js';
import { user } from '@/lib/session.js';
import { send } from '@/lib/mail.js';

const KINDS = ['bug', 'idea', 'support'], HOUR = 10;
const cut = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');

/* Сообщения из форм «Нашли баг?», «Предложить функцию» и «Написать нам» */
export const POST = route(async req => {
  const b = await body(req, 900_000), text = cut(b.text, 4000);
  if (!KINDS.includes(b.kind) || text.length < 5) return fail('Напиши пару слов');
  const email = b.email ? mail(b.email) : '';
  if (b.kind === 'support' && !email) return fail('Проверь почту');
  /* адрес не храним, только его отпечаток: он нужен, чтобы ограничить частоту */
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'local';
  const ip_hash = createHmac('sha256', need('SESSION_SECRET')).update('fb:' + ip).digest('hex').slice(0, 32), db = admin();
  const last = ok(await db.from('feedback').select('id').eq('ip_hash', ip_hash).gt('created_at', new Date(Date.now() - 36e5).toISOString()).limit(HOUR));
  if (last.length >= HOUR) return fail('Слишком много сообщений. Попробуй через час', 429);
  const info = Object.fromEntries(Object.entries(b.info && typeof b.info === 'object' && !Array.isArray(b.info) ? b.info : {}).slice(0, 10).map(([k, v]) => [String(k).slice(0, 20), String(v).slice(0, 300)]));
  const shot = /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(b.shot || '') ? b.shot : null;
  ok(await db.from('feedback').insert({ user_id: await user(), kind: b.kind, category: cut(b.cat, 80), text, email: email || null, info, screenshot: shot, ip_hash }));
  /* письмо команде, если задан адрес. Не ушло письмо, сообщение всё равно в базе */
  if (process.env.SUPPORT_EMAIL) try {
    const l = [text, '', email && 'Ответить: ' + email, ...Object.entries(info).map(([k, v]) => `${k}: ${v}`), shot && 'Скриншот лежит в таблице feedback'].filter(x => x !== false && x !== null).join('\n');
    await send({ to: process.env.SUPPORT_EMAIL, subject: `Feiluna, ${b.kind}: ${(cut(b.cat, 60) || text.slice(0, 60)).replace(/\s+/g, ' ')}`, text: l, html: `<pre style="white-space:pre-wrap;font:15px/1.5 sans-serif">${esc(l)}</pre>` });
  } catch (e) { console.error(e); }
  return json({ ok: true });
});
