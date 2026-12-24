import { route, json, fail, body, mail } from '@/lib/http.js';
import { byEmail } from '@/lib/db.js';
import { issue } from '@/lib/otp.js';
import { setPre } from '@/lib/session.js';
import { over, ipOf } from '@/lib/limit.js';

/* Ответ одинаковый, есть такой аккаунт или нет */
export const POST = route(async req => {
  const email = mail((await body(req)).email);
  if (!email) return fail('Проверь почту');
  if (await over('rst:' + ipOf(req), 12, 3600)) return fail('Слишком много попыток. Подожди немного', 429);
  const p = await byEmail(email);
  if (p) try { await issue(p.id, email, 'reset'); } catch (e) { console.error(e); }
  await setPre(p?.id || '', 'reset');
  return json({ next: 'code', wait: 60 });
});
