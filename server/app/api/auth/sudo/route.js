import { route, json, fail } from '@/lib/http.js';
import { me, sudo } from '@/lib/session.js';
import { issue } from '@/lib/otp.js';

/* код на свою почту перед опасным действием */
export const POST = route(async () => {
  const p = await me();
  if (!p) return fail('Нужен вход', 401);
  if (await sudo(p.id)) return json({ next: 'done' });
  const wait = await issue(p.id, p.email, 'login', 'sudo');
  return json({ next: 'code', wait: wait || 60, sent: !wait });
});
