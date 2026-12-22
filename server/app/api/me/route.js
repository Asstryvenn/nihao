import { route, json, fail, body } from '@/lib/http.js';
import { admin, ok, profile, patch } from '@/lib/db.js';
import { user, clear } from '@/lib/session.js';

const FLAGS = ['notify_email', 'notify_telegram', 'notify_plan', 'two_factor_enabled'];
const view = p => ({ email: p.email, name: p.name, data: p.data, telegram: p.telegram_chat_id ? { on: true, username: p.telegram_username } : { on: false }, ...Object.fromEntries(FLAGS.map(k => [k, p[k]])) });

export const GET = route(async () => {
  const id = await user(), p = id && (await profile(id));
  return p ? json(view(p)) : fail('Нужен вход', 401);
});
export const PATCH = route(async req => {
  const id = await user();
  if (!id) return fail('Нужен вход', 401);
  const b = await body(req, 1_500_000), v = {};
  for (const k of FLAGS) if (typeof b[k] === 'boolean') v[k] = b[k];
  if (typeof b.name === 'string') v.name = b.name.trim().slice(0, 40);
  if (b.data && typeof b.data === 'object' && !Array.isArray(b.data)) v.data = b.data;
  if (!Object.keys(v).length) return fail('Нечего менять');
  await patch(id, v);
  return json({ ok: true });
});
export const DELETE = route(async () => {
  const id = await user();
  if (!id) return fail('Нужен вход', 401);
  ok(await admin().auth.admin.deleteUser(id));
  await clear();
  return json({ ok: true });
});
