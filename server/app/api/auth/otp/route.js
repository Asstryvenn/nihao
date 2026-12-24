import { route, json, fail } from '@/lib/http.js';
import { profile } from '@/lib/db.js';
import { left } from '@/lib/otp.js';
import { pre } from '@/lib/session.js';

/* странице кода: куда ушло письмо и когда можно просить новое */
export const GET = route(async () => {
  const s = await pre();
  if (!s) return fail('Время вышло. Начни вход заново', 401);
  /* для сброса пароля не выдаём, есть ли такая почта */
  const p = s.purpose !== 'reset' && s.uid && (await profile(s.uid));
  if (!p) return json({ email: '', purpose: s.purpose, wait: 60 });
  return json({ email: p.email, purpose: s.purpose, wait: await left(p.id) });
});
