import { admin, ok, patch } from '@/lib/db.js';
import { need } from '@/lib/env.js';
import { digest } from '@/lib/digest.js';
import { send, digestMail } from '@/lib/mail.js';
import { same } from '@/lib/session.js';
import { say } from '@/lib/telegram.js';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;
const PAGE = 200;

export async function GET(req) {
  if (!same(req.headers.get('authorization') || '', `Bearer ${need('CRON_SECRET')}`)) return new Response('no', { status: 401 });
  const db = admin(), today = new Date().toISOString().slice(0, 10), res = { users: 0, email: 0, telegram: 0, errors: 0 };
  /* отметка до отправки: лучше пропустить письмо, чем прислать его дважды */
  const claim = async (user_id, channel) => !(await db.from('notification_log').insert({ user_id, day: today, channel })).error;
  const free = async (user_id, channel) => { await db.from('notification_log').delete().eq('user_id', user_id).eq('day', today).eq('channel', channel); };
  for (let last = '00000000-0000-0000-0000-000000000000'; ;) {
    const us = ok(await db.from('profiles').select('id,email,telegram_chat_id,notify_email,notify_telegram,notify_plan,plan:data->>planLine').eq('email_verified', true).gt('id', last).order('id', { ascending: true }).limit(PAGE));
    if (!us.length) break;
    last = us.at(-1).id;
    const rows = ok(await db.from('saved_unis').select('*').in('user_id', us.map(u => u.id)).gte('deadline', today));
    for (const u of us) {
      const d = digest(rows.filter(r => r.user_id === u.id), today, u.notify_plan ? String(u.plan || '').slice(0, 300) : '');
      if (!d) continue;
      res.users++;
      if (u.notify_email && (await claim(u.id, 'email'))) {
        try { await send({ to: u.email, ...digestMail(d), key: `digest-${u.id}-${today}` }); res.email++; } catch (e) { console.error(e); res.errors++; await free(u.id, 'email'); }
        /* у Resend лимит запросов в секунду */
        await new Promise(r => setTimeout(r, +(process.env.MAIL_GAP_MS ?? 550)));
      }
      if (u.telegram_chat_id && u.notify_telegram && (await claim(u.id, 'telegram'))) {
        try { await say(u.telegram_chat_id, d.tg); res.telegram++; } catch (e) {
          if (e.code === 403) await patch(u.id, { telegram_chat_id: null, telegram_username: null });
          else { console.error(e); res.errors++; await free(u.id, 'telegram'); }
        }
      }
    }
    if (us.length < PAGE) break;
  }
  return Response.json(res);
}
