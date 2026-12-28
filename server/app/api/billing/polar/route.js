import { raw, uuid } from '@/lib/http.js';
import { polarOn, polarSigned, polarSub } from '@/lib/polar.js';

const say = status => new Response(null, { status });
/* Уведомления Polar о подписке. Верим только подписи */
export async function POST(req) {
  if (!polarOn()) return say(503);
  const t = await raw(req, 500_000);
  if (!t || !polarSigned(req.headers, t)) return say(403);
  let e; try { e = JSON.parse(t); } catch { return say(400); }
  const id = String(e?.type).startsWith('subscription.') && uuid(e.data?.id);
  if (id) try { await polarSub(id); } catch (x) { console.error(x); return say(500); }
  return say(202);
}
