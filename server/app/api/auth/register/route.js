import { route, json, fail, body, mail, strong } from '@/lib/http.js';
import { admin, ok, byEmail } from '@/lib/db.js';
import { issue } from '@/lib/otp.js';
import { setPre } from '@/lib/session.js';

export const POST = route(async req => {
  const b = await body(req), email = mail(b.email), name = String(b.name || '').trim().slice(0, 40);
  if (!email) return fail('Проверь почту');
  if (!strong(b.password)) return fail('Пароль от 8 до 72 символов');
  const old = await byEmail(email);
  if (old?.email_verified) return fail('Такой аккаунт уже есть. Войди', 409);
  let id = old?.id;
  if (id) ok(await admin().auth.admin.updateUserById(id, { password: b.password }));
  else {
    const r = await admin().auth.admin.createUser({ email, password: b.password, email_confirm: true });
    if (r.error) return fail('Не получилось создать аккаунт', 409);
    id = r.data.user.id;
  }
  ok(await admin().from('profiles').upsert({ id, email, name }));
  const wait = await issue(id, email, 'signup');
  await setPre(id, 'signup');
  return json({ next: 'code', wait: wait || 60 });
});
