import { route } from '@/lib/http.js';
import { SITE } from '@/lib/env.js';
import { me } from '@/lib/session.js';
import { owner } from '@/lib/plan.js';

/* /admin: владельца ведём в админку, остальных на главную */
export const GET = route(async () => {
  const p = await me();
  return new Response(null, { status: 302, headers: { location: SITE() + (owner(p) ? '/#admin' : '/'), 'cache-control': 'no-store' } });
});
