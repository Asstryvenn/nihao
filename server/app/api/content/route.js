import { route } from '@/lib/http.js';
import { admin } from '@/lib/db.js';
import { settings } from '@/lib/settings.js';
import { polarOn, polarPrice, TRIAL } from '@/lib/polar.js';
import { SELL } from '@/lib/plan.js';

export const dynamic = 'force-dynamic';
/* правки контента из админки, они видны всем */
export const GET = route(async () => {
  const { data } = await admin().from('content').select('kind,id,data,hidden').in('kind', ['uni', 'prof', 'q', 'hsk']).limit(2000);
  const s = await settings(), usd = SELL() && polarOn() ? await polarPrice() : null;
  return Response.json({ gift: s.gift, pay: SELL() && polarOn() ? { month: 0, year: 0 } : s.pay, ...(usd ? { usd, trial: TRIAL } : {}), ai: { free: s.ai.free, pro: s.ai.pro }, list: (data || []).map(x => [x.kind, x.id, x.hidden ? null : x.data]) }, { headers: { 'cache-control': 'public, max-age=60, s-maxage=60' } });
});
