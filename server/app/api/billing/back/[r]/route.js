import { SITE } from '@/lib/env.js';
import { over, ipOf } from '@/lib/limit.js';
import { payKeys } from '@/lib/freedom.js';
import { order, settle } from '@/lib/billing.js';
import { me } from '@/lib/session.js';
import { polarOn, polarFind } from '@/lib/polar.js';

export const dynamic = 'force-dynamic';
/* Сюда человек возвращается со страницы оплаты. Pro отсюда не включаем на слово: спрашиваем статус у Freedom Pay */
export async function GET(req, ctx) {
  const r = (await ctx.params).r, good = r === 'ok' || r === 'polar', id = new URL(req.url).searchParams.get('pg_order_id') || '';
  if (r === 'polar' && polarOn()) try {
    const p = await me(); if (p && !(await over('back:' + p.id, 20, 600))) await polarFind(p);
  } catch (e) { console.error(e); }
  if (r === 'ok' && payKeys() && /^f[0-9a-f]{30}$/.test(id)) try {
    if (!(await over('back:' + ipOf(req), 20, 600))) { const o = await order(id); if (o) await settle(o); }
  } catch (e) { console.error(e); }
  return new Response(null, { status: 303, headers: { location: `${SITE()}/?paid=${good ? 1 : 0}#pricing`, 'cache-control': 'no-store' } });
}
