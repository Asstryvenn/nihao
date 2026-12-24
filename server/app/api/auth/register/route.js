import { randomUUID } from 'node:crypto';
import { route, json, fail, body, mail, strong } from '@/lib/http.js';
import { admin, ok, byEmail, agreed } from '@/lib/db.js';
import { issue } from '@/lib/otp.js';
import { setPre } from '@/lib/session.js';
import { over, ipOf } from '@/lib/limit.js';

export const POST = route(async req => {
  const b = await body(req), email = mail(b.email), name = String(b.name || '').trim().slice(0, 40), app_metadata = { reg: randomUUID() };
  if (!email) return fail('Проверь почту');
  if (!strong(b.password)) return fail('Пароль от 8 до 72 символов');
  if (b.agree !== true) return fail('Прими условия, чтобы продолжить');
  if (await over('reg:' + ipOf(req), 12, 3600)) return fail('Слишком много попыток. Подожди немного', 429);
  const old = await byEmail(email);
  if (old?.blocked) return fail('Аккаунт заблокирован. Напиши в поддержку', 403);
  if (old?.email_verified) return fail('Такой аккаунт уже есть. Войди', 409);
  let id = old?.id;
  if (id) ok(await admin().auth.admin.updateUserById(id, { password: b.password, app_metadata }));
  else {
    const r = await admin().auth.admin.createUser({ email, password: b.password, email_confirm: true, app_metadata });
    if (r.error) return fail('Не получилось создать аккаунт', 409);
    id = r.data.user.id;
  }
  ok(await admin().from('profiles').upsert({ id, email, name }));
  await agreed(id);
  const wait = await issue(id, email, 'signup');
  await setPre(id, 'signup', app_metadata.reg);
  return json({ next: 'code', wait: wait || 60 });
});
