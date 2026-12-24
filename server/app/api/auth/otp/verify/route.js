import { cookies } from 'next/headers';
import { route, json, fail, body } from '@/lib/http.js';
import { admin, ok, patch } from '@/lib/db.js';
import { check } from '@/lib/otp.js';
import { pre, setSession, seal, base } from '@/lib/session.js';
import { over, ipOf } from '@/lib/limit.js';

const SAY = { wrong: 'Код не подходит', expired: 'Код устарел. Запроси новый', locked: 'Пять неверных попыток. Запроси новый код', none: 'Запроси новый код' };
export const POST = route(async req => {
  const s = await pre(), code = String((await body(req)).code || '');
  if (!s) return fail('Время вышло. Начни вход заново', 401);
  if (!/^\d{6}$/.test(code)) return fail('В коде 6 цифр');
  if (await over('otp:' + ipOf(req), 40, 900)) return fail('Слишком много попыток. Подожди немного', 429);
  if (s.purpose === 'signup' && ok(await admin().auth.admin.getUserById(s.uid)).user?.app_metadata?.reg !== s.reg) return fail('Эту почту зарегистрировали ещё раз. Начни заново', 409, { state: 'expired' });
  const r = s.uid ? await check(s.uid, s.purpose, code) : 'wrong';
  if (r !== 'ok') return fail(SAY[r] || SAY.wrong, r === 'locked' ? 429 : 400, { state: r });
  if (s.purpose === 'reset') {
    const c = await cookies();
    c.set('nihao_pre', seal({ uid: s.uid, purpose: 'newpass', k: 'pre' }, 600), { ...base, maxAge: 600 });
    return json({ next: 'password' });
  }
  if (s.purpose === 'signup') await patch(s.uid, { email_verified: true });
  await setSession(s.uid);
  return json({ next: 'done' });
});
