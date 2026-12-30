import { admin, ok, patch } from '@/lib/db.js';
import { need, SITE } from '@/lib/env.js';
import { digest, word } from '@/lib/digest.js';
import { news, streak } from '@/lib/news.js';
import { wordOf } from '@/lib/slovo.js';
import { send, digestMail } from '@/lib/mail.js';
import { same, seal } from '@/lib/session.js';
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
    const us = ok(await db.from('profiles').select('id,email,telegram_chat_id,notify_email,notify_telegram,notify_plan,plan:data->>planLine,n:data->set->n,lang:data->>lang,hsk:data->ank->>hsk,days:data->prep->days').eq('email_verified', true).gt('id', last).order('id', { ascending: true }).limit(PAGE));
    if (!us.length) break;
    last = us.at(-1).id;
    const rows = ok(await db.from('saved_unis').select('*').in('user_id', us.map(u => u.id)).gte('deadline', today));
    for (const u of us) {
      /* каждый канал собираем отдельно: дедлайны, новые уроки и серия включаются по одному */
      const n = u.n || {}, days = streak(u.days, today), mine = rows.filter(r => r.user_id === u.id);
      const make = (dl, le, se) => digest(dl ? mine : [], today, dl && u.notify_plan ? String(u.plan || '').slice(0, 300) : '', [...(se && days ? [`Серия ${days} ${word(days)}. Реши сегодня хотя бы одну задачу, чтобы её не потерять.`] : []), ...(le ? news(today) : [])]);
      const d = make(u.notify_email, n.le, n.se), g = u.telegram_chat_id ? make(u.notify_telegram, n.lt, n.st) : null;
      /* слово дня идёт в том же письме: больше одного письма в день не шлём */
      const w = n.we ? wordOf(u.hsk, today, u.lang) : null;
      if (!d && !g && !w) continue;
      res.users++;
      if ((d || w) && (await claim(u.id, 'email'))) {
        try { await send({ to: u.email, ...digestMail(d, `${SITE()}/api/unsub?t=${seal({ uid: u.id, k: 'unsub' }, 365 * 86400)}`, w), key: `digest-${u.id}-${today}` }); res.email++; } catch (e) { console.error(e); res.errors++; await free(u.id, 'email'); }
        /* у Resend лимит запросов в секунду */
        await new Promise(r => setTimeout(r, +(process.env.MAIL_GAP_MS ?? 550)));
      }
      if (g && (await claim(u.id, 'telegram'))) {
        try { await say(u.telegram_chat_id, g.tg); res.telegram++; } catch (e) {
          if (e.code === 403) await patch(u.id, { telegram_chat_id: null, telegram_username: null });
          else { console.error(e); res.errors++; await free(u.id, 'telegram'); }
        }
      }
    }
    if (us.length < PAGE) break;
  }
  /* уборка: старые счётчики, коды и события */
  const ago = d => new Date(Date.now() - d * 864e5).toISOString();
  await db.from('hits').delete().lt('until', ago(1));
  await db.from('otp_codes').delete().lt('created_at', ago(2));
  await db.from('visits').delete().lt('at', ago(90));
  await db.from('igra_players').delete().lt('at', ago(0.01));
  return Response.json(res);
}
