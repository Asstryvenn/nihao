import { route, json, fail, body, strong } from '@/lib/http.js';
import { admin, ok, patch } from '@/lib/db.js';
import { pre, setSession } from '@/lib/session.js';

export const POST = route(async req => {
  const s = await pre(), { password } = await body(req);
  if (s?.purpose !== 'newpass') return fail('Время вышло. Начни заново', 401);
  if (!strong(password)) return fail('Пароль от 8 до 72 символов');
  ok(await admin().auth.admin.updateUserById(s.uid, { password }));
  await patch(s.uid, { email_verified: true });
  await patch(s.uid, { session_from: new Date().toISOString() });
  await setSession(s.uid);
  return json({ next: 'done' });
});
