import { createHash } from 'node:crypto';
import { admin, ok, profile, patch } from '@/lib/db.js';
import { need, SITE } from '@/lib/env.js';
import { esc } from '@/lib/http.js';
import { same } from '@/lib/session.js';
import { say } from '@/lib/telegram.js';

const done = () => Response.json({ ok: true });
export async function POST(req) {
  /* Telegram присылает этот заголовок сам, если задать secret_token в setWebhook */
  if (!same(req.headers.get('x-telegram-bot-api-secret-token') || '', need('TELEGRAM_WEBHOOK_SECRET'))) return new Response('no', { status: 401 });
  const m = (await req.json().catch(() => null))?.message;
  if (!m?.text || m.chat?.type !== 'private') return done();
  try {
    const chat = m.chat.id, [, cmd, arg] = m.text.match(/^\/(\w+)(?:@\w+)?(?:\s+([\w-]{10,64}))?/) || [], db = admin();
    if (cmd === 'start' && arg) {
      /* удаляем и читаем сразу: ссылка срабатывает один раз */
      const l = ok(await db.from('telegram_links').delete().eq('token_hash', createHash('sha256').update(arg).digest('hex')).gt('expires_at', new Date().toISOString()).select('user_id'))[0];
      if (!l) { await say(chat, 'Ссылка устарела. Нажми «Подключить Telegram» в настройках ещё раз.'); return done(); }
      ok(await db.from('profiles').update({ telegram_chat_id: null, telegram_username: null }).eq('telegram_chat_id', chat));
      await patch(l.user_id, { telegram_chat_id: chat, telegram_username: m.from?.username || null, notify_telegram: true });
      const p = await profile(l.user_id);
      await say(chat, `Привет${p.name ? ', ' + esc(p.name) : ''}! Telegram подключён.\n\nКаждое утро буду присылать дедлайны сохранённых вузов.\nВыключить: /stop`);
    } else if (cmd === 'stop') {
      ok(await db.from('profiles').update({ telegram_chat_id: null, telegram_username: null }).eq('telegram_chat_id', chat));
      await say(chat, 'Отключил. Вернуть можно в настройках на сайте.');
    } else await say(chat, `Подключить уведомления можно здесь: ${SITE()}/#settings-notifications`);
  } catch (e) { console.error(e); }
  return done();
}
