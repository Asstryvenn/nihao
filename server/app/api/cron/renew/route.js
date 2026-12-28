import { admin, ok } from '@/lib/db.js';
import { need } from '@/lib/env.js';
import { same } from '@/lib/session.js';
import { payKeys } from '@/lib/freedom.js';
import { renew, settle } from '@/lib/billing.js';
import { polarOn, polarSync, isPolar } from '@/lib/polar.js';

export const dynamic = 'force-dynamic';
export const maxDuration = 300;
const PAGE = 100;

/* Раз в день: списать за новый срок и проверить платежи, о которых не пришло уведомление */
export async function GET(req) {
  if (!same(req.headers.get('authorization') || '', `Bearer ${need('CRON_SECRET')}`)) return new Response('no', { status: 401 });
  const db = admin(), res = { paid: 0, fail: 0, wait: 0, checked: 0 }, end = Date.now() + 240_000, now = new Date().toISOString();
  if (!payKeys() && !polarOn()) return Response.json({ off: true });
  const since = new Date(Date.now() - 3 * 864e5).toISOString(), lost = await db.from('pay_orders').select('*').eq('kind', 'first').eq('status', 'new').gt('created_at', since).order('created_at', { ascending: false }).limit(PAGE);
  if (lost.error) return Response.json({ off: 'sql' });
  if (payKeys()) for (const o of lost.data) { if (Date.now() > end - 120_000) break; try { if ((await settle(o)) === 'paid') res.checked++; } catch (e) { console.error(e); } }
  for (let last = '00000000-0000-0000-0000-000000000000'; Date.now() < end;) {
    const ps = ok(await db.from('profiles').select('*').eq('pay_renew', true).lt('pay_next', now).gt('id', last).order('id', { ascending: true }).limit(PAGE));
    for (const p of ps) {
      if (Date.now() > end) break;
      last = p.id;
      if (!p.pay_sub_id) continue;
      /* Polar списывает сам. Здесь только сверяемся, если уведомление потерялось */
      if (isPolar(p)) { if (polarOn()) try { await polarSync(p); res.checked++; } catch (e) { console.error(e); res.wait++; } continue; }
      if (!payKeys()) continue;
      try { const r = await renew(p); res[r === 'paid' ? 'paid' : r === 'fail' || r === 'stop' ? 'fail' : 'wait']++; } catch (e) { console.error(e); res.wait++; }
    }
    if (ps.length < PAGE) break;
  }
  return Response.json(res);
}
