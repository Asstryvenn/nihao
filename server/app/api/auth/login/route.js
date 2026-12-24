import { randomUUID } from 'node:crypto';
import { route, json, fail, body, mail } from '@/lib/http.js';
import { admin, ok, anon, profile } from '@/lib/db.js';
import { issue } from '@/lib/otp.js';
import { mailOn } from '@/lib/mail.js';
import { setPre, setSession } from '@/lib/session.js';

export const POST = route(async req => {
  const b = await body(req), email = mail(b.email);
  if (!email || typeof b.password !== 'string') return fail('Почта или пароль не подходят', 401);
  const r = await anon().auth.signInWithPassword({ email, password: b.password });
  if (r.error) return r.error.status === 429 ? fail('Слишком много попыток. Подожди минуту', 429) : fail('Почта или пароль не подходят', 401);
  const id = r.data.user.id, p = await profile(id);
  if (!p) return fail('Почта или пароль не подходят', 401);
  /* код с почты просим у всех. Пока письма не подключены, прислать его нечем */
  if (p.email_verified && !mailOn()) { await setSession(id); return json({ next: 'done' }); }
  const purpose = p.email_verified ? 'login' : 'signup', wait = await issue(id, email, purpose);
  const reg = purpose === 'signup' ? randomUUID() : '';
  if (reg) ok(await admin().auth.admin.updateUserById(id, { app_metadata: { reg } }));
  await setPre(id, purpose, reg);
  return json({ next: 'code', wait: wait || 60 });
});
