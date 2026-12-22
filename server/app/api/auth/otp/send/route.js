import { route, json, fail } from '@/lib/http.js';
import { profile } from '@/lib/db.js';
import { issue } from '@/lib/otp.js';
import { pre } from '@/lib/session.js';

export const POST = route(async () => {
  const s = await pre();
  if (!s) return fail('Время вышло. Начни вход заново', 401);
  /* для сброса пароля не выдаём, есть ли такая почта */
  const p = s.uid && (await profile(s.uid));
  if (!p) return json({ wait: 60 });
  const wait = await issue(p.id, p.email, s.purpose);
  return wait ? fail('Код уже отправлен', 429, { wait }) : json({ wait: 60 });
});
