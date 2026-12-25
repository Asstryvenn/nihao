import { route, json, fail, body, uuid } from '@/lib/http.js';
import { me } from '@/lib/session.js';
import { list, drop } from '@/lib/ai/memory.js';

/* Что ИИ помнит о человеке. Видит и стирает только он сам */
export const GET = route(async () => { const p = await me(); return p ? json({ list: await list(p.id) }) : fail('Нужен вход', 401); });
export const DELETE = route(async req => {
  const p = await me(); if (!p) return fail('Нужен вход', 401);
  const b = await body(req, 500), id = uuid(b.id);
  if (!id && b.all !== true) return fail('Что стереть?');
  return (await drop(p.id, id)) ? json({ ok: true }) : fail('Не получилось. Попробуй ещё раз', 503);
});
