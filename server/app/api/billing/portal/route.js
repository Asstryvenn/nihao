import { route, json, fail } from '@/lib/http.js';
import { me } from '@/lib/session.js';
import { over } from '@/lib/limit.js';
import { polarOn, isPolar, polarPortal } from '@/lib/polar.js';

/* Карта и чеки на странице Polar */
export const POST = route(async () => {
  const p = await me();
  if (!p) return fail('Нужен вход', 401);
  if (!polarOn() || !isPolar(p)) return fail('Подписки нет', 404);
  if (await over('pay:' + p.id, 10, 3600)) return fail('Слишком много попыток. Попробуй позже', 429);
  try { return json({ url: await polarPortal(p) }); } catch (e) { console.error(e); return fail('Платёжный сервис не ответил. Попробуй позже', 502); }
});
