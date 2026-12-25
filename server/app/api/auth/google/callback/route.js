import { randomBytes } from 'node:crypto';
import { cookies } from 'next/headers';
import { route } from '@/lib/http.js';
import { SITE } from '@/lib/env.js';
import { finish } from '@/lib/google.js';
import { admin, ok, byEmail, patch, agreed } from '@/lib/db.js';
import { open, same, setPre, setSession } from '@/lib/session.js';
import { issue } from '@/lib/otp.js';
import { mailOn } from '@/lib/mail.js';

const code = w => Response.redirect(`${SITE()}/?google=code&w=${w || 60}#kod`, 302);
const back = s => Response.redirect(`${SITE()}/?google=${s}#${s === 'ok' ? 'profile' : 'login'}`, 302);
export const GET = route(async req => {
  const q = new URL(req.url).searchParams, c = await cookies(), o = open(c.get('nihao_g')?.value);
  c.delete('nihao_g');
  if (q.get('error')) return back('cancel');
  if (o?.k !== 'g' || !q.get('code') || !same(q.get('state'), o.state)) return back('error');
  try {
    const g = await finish(q.get('code'), o), old = await byEmail(g.email);
    if (old?.blocked) return back('blocked');
    let id = old?.id;
    if (!id) {
      const r = await admin().auth.admin.createUser({ email: g.email, password: randomBytes(32).toString('base64url'), email_confirm: true });
      if (r.error) throw new Error(r.error.message);
      id = r.data.user.id;
      ok(await admin().from('profiles').upsert({ id, email: g.email, name: g.name, email_verified: true }));
      await agreed(id);
    } else if (!old.email_verified) {
      /* почту раньше мог вписать кто угодно: его пароль больше не действует */
      ok(await admin().auth.admin.updateUserById(id, { password: randomBytes(32).toString('base64url') }));
      await patch(id, { email_verified: true, name: g.name || old.name });
    }
    /* код с почты просим у всех. Пока письма не подключены, прислать его нечем, поэтому пускаем сразу */
    if (!mailOn()) { await setSession(id); return back('ok'); }
    let w;
    try { w = await issue(id, g.email, 'login', 'login', o.l); } catch (e) { console.error(e); return back('mail'); }
    await setPre(id, 'login');
    return code(w);
  } catch (e) { console.error(e); return back('error'); }
});
