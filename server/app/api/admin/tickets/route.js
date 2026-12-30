import { json, fail, body, uuid } from '@/lib/http.js';
import { admin, ok } from '@/lib/db.js';
import { guard, NOSQL } from '@/lib/admin.js';

const ST = ['new', 'work', 'done'];
export const GET = guard(async req => {
  const s = new URL(req.url).searchParams, db = admin(), id = uuid(s.get('shot'));
  if (id) return json({ shot: ok(await db.from('feedback').select('screenshot').eq('id', id).maybeSingle())?.screenshot || null });
  /* оценки сайта: сколько каких звёзд и последние отзывы. Для среднего берём последние 1000 */
  if (s.get('rates')) {
    const { data, error } = await db.from('feedback').select('id,text,info,created_at').eq('category', 'rate').order('created_at', { ascending: false }).limit(1000);
    if (error) return NOSQL();
    const n = [0, 0, 0, 0, 0]; for (const x of data) { const k = +x.info?.stars; if (k >= 1 && k <= 5) n[k - 1]++; }
    const all = n.reduce((a, x) => a + x, 0);
    return json({ n, all, avg: all ? Math.round(n.reduce((a, x, i) => a + x * (i + 1), 0) / all * 10) / 10 : 0, rows: data.filter(x => x.text).slice(0, 200).map(x => ({ text: x.text, stars: +x.info.stars, page: x.info.page || '', at: x.created_at })) });
  }
  let q = db.from('feedback').select('id,kind,category,text,email,info,status,created_at').neq('category', 'rate');
  if (ST.includes(s.get('status'))) q = q.eq('status', s.get('status'));
  const { data, error } = await q.order('created_at', { ascending: false }).limit(200);
  return error ? NOSQL() : json({ rows: data });
});
export const PATCH = guard(async req => {
  const b = await body(req, 1000), id = uuid(b.id);
  if (!id || !ST.includes(b.status)) return fail('Неверный запрос');
  ok(await admin().from('feedback').update({ status: b.status }).eq('id', id));
  return json({ ok: true });
});
