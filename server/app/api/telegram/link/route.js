import { createHash, randomBytes } from 'node:crypto';
import { route, json, fail } from '@/lib/http.js';
import { admin, ok, patch } from '@/lib/db.js';
import { user } from '@/lib/session.js';
import { need } from '@/lib/env.js';

export const POST = route(async () => {
  const id = await user();
  if (!id) return fail('Нужен вход', 401);
  const token = randomBytes(24).toString('base64url'), db = admin();
  ok(await db.from('telegram_links').delete().eq('user_id', id));
  ok(await db.from('telegram_links').insert({ token_hash: createHash('sha256').update(token).digest('hex'), user_id: id, expires_at: new Date(Date.now() + 900e3).toISOString() }));
  return json({ url: `https://t.me/${need('TELEGRAM_BOT_USERNAME').replace(/^@/, '')}?start=${token}` });
});
export const DELETE = route(async () => {
  const id = await user();
  if (!id) return fail('Нужен вход', 401);
  await patch(id, { telegram_chat_id: null, telegram_username: null });
  return json({ ok: true });
});
