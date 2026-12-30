import { createHmac } from 'node:crypto';
import { route, json, fail, body, mail, esc, jpeg } from '@/lib/http.js';
import { admin, ok } from '@/lib/db.js';
import { need } from '@/lib/env.js';
import { user } from '@/lib/session.js';
import { send } from '@/lib/mail.js';

/* rate: звёзды от 1 до 5 и отзыв по желанию. В таблице лежат как idea с пометкой rate, новых колонок не нужно */
const KINDS = ['bug', 'idea', 'support', 'rate'], HOUR = 10;
const cut = (v, n) => (typeof v === 'string' ? v.trim().slice(0, n) : '');

/* Сообщения из форм «Нашли баг?», «Предложить функцию» и «Написать нам» */
export const POST = route(async req => {
  const b = await body(req, 900_000), text = cut(b.text, 4000), rate = b.kind === 'rate';
  if (rate && (!Number.isInteger(b.stars) || b.stars < 1 || b.stars > 5)) return fail('Неверный запрос');
  if (!KINDS.includes(b.kind) || (!rate && text.length < 5)) return fail('Напиши пару слов');
  const email = b.email ? mail(b.email) : '';
  if (b.kind === 'support' && !email) return fail('Проверь почту');
  /* адрес не храним, только его отпечаток: он нужен, чтобы ограничить частоту */
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'local';
  const ip_hash = createHmac('sha256', need('SESSION_SECRET')).update('fb:' + ip).digest('hex').slice(0, 32), db = admin();
  const last = ok(await db.from('feedback').select('id').eq('ip_hash', ip_hash).gt('created_at', new Date(Date.now() - 36e5).toISOString()).limit(HOUR));
  if (last.length >= HOUR) return fail('Слишком много сообщений. Попробуй через час', 429);
  const info = Object.fromEntries(Object.entries(b.info && typeof b.info === 'object' && !Array.isArray(b.info) ? b.info : {}).slice(0, 10).map(([k, v]) => [String(k).slice(0, 20), String(v).slice(0, 300)]));
  const shot = jpeg(b.shot, 800_000), user_id = await user();
  if (rate) {
    ok(await db.from('feedback').insert({ user_id, kind: 'idea', category: 'rate', text: text.slice(0, 1000), email: null, info: { ...info, stars: String(b.stars) }, screenshot: null, ip_hash, status: 'done' }));
    if (!text) return json({ ok: true });
  } else
  ok(await db.from('feedback').insert({ user_id, kind: b.kind, category: cut(b.cat, 80).replace(/^rate$/, ''), text, email: email || null, info, screenshot: shot, ip_hash }));
  /* письмо команде, если задан адрес. Не ушло письмо, сообщение всё равно в базе */
  if (process.env.SUPPORT_EMAIL) try {
    const l = [text, '', email && 'Ответить: ' + email, ...Object.entries(info).map(([k, v]) => `${k}: ${v}`), shot && 'Скриншот лежит в таблице feedback'].filter(x => x !== false && x !== null).join('\n');
    await send({ to: process.env.SUPPORT_EMAIL, subject: `Feiluna, ${rate ? b.stars + ' из 5' : b.kind}: ${(cut(b.cat, 60) || text.slice(0, 60)).replace(/\s+/g, ' ')}`, text: l, html: `<pre style="white-space:pre-wrap;font:15px/1.5 sans-serif">${esc(l)}</pre>` });
  } catch (e) { console.error(e); }
  return json({ ok: true });
});
