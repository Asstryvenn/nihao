import { route, json, fail } from '@/lib/http.js';
import { profile } from '@/lib/db.js';
import { user } from '@/lib/session.js';
import { say } from '@/lib/telegram.js';
import { over } from '@/lib/limit.js';

export const POST = route(async () => {
  const id = await user(), p = id && (await profile(id));
  if (!p) return fail('Нужен вход', 401);
  if (await over('tg:' + id, 5, 3600)) return fail('Слишком много попыток. Подожди немного', 429);
  if (!p.telegram_chat_id) return fail('Сначала подключи Telegram');
  try { await say(p.telegram_chat_id, 'Всё работает. Сюда будут приходить дедлайны твоих вузов.'); } catch (e) {
    if (e.code === 403) return fail('Бот заблокирован. Разблокируй его в Telegram');
    throw e;
  }
  return json({ ok: true });
});
