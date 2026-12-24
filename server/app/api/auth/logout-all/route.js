import { route, json, fail } from '@/lib/http.js';
import { patch } from '@/lib/db.js';
import { user, clear } from '@/lib/session.js';

/* Все входы, сделанные до этой минуты, перестают действовать */
export const POST = route(async () => {
  const id = await user();
  if (!id) return fail('Нужен вход', 401);
  await patch(id, { session_from: new Date().toISOString() });
  await clear();
  return json({ ok: true });
});
