import { cookies } from 'next/headers';
import { route } from '@/lib/http.js';
import { SITE } from '@/lib/env.js';
import { begin, googleOn } from '@/lib/google.js';
import { seal, base } from '@/lib/session.js';

export const GET = route(async () => {
  if (!googleOn()) return Response.redirect(SITE() + '/?google=off#login', 302);
  const { o, url } = begin();
  (await cookies()).set('nihao_g', seal(o, 600), { ...base, maxAge: 600 });
  return Response.redirect(url, 302);
});
