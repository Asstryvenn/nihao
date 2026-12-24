import { route, json, fail, body } from '@/lib/http.js';
import { me } from '@/lib/session.js';
import { planOf } from '@/lib/plan.js';
import { hit } from '@/lib/limit.js';
import { LIMITS, keyOf } from '@/lib/use.js';

/* считает решённые за день задачи и карточки на бесплатном тарифе */
export const POST = route(async req => {
  const p = await me(), { k } = await body(req, 500);
  if (!p) return fail('Нужен вход', 401);
  if (!Object.hasOwn(LIMITS, k)) return fail('Неверный запрос');
  if ((await planOf(p)).pro) return json({ left: null });
  const n = await hit(keyOf(p.id, k), 90_000);
  return n > LIMITS[k] ? fail('На сегодня всё', 429, { code: 'limit', n }) : json({ n: n ?? 0 });
});
