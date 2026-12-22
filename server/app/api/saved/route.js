import { route, json, fail, body } from '@/lib/http.js';
import { admin, ok } from '@/lib/db.js';
import { user } from '@/lib/session.js';

const s = (v, n) => String(v ?? '').slice(0, n);
export const PUT = route(async req => {
  const id = await user();
  if (!id) return fail('Нужен вход', 401);
  const { list } = await body(req);
  if (!Array.isArray(list) || list.length > 200) return fail('Неверный список');
  const rows = [...new Map(list.filter(x => x?.id).map(x => [s(x.id, 60), {
    user_id: id, uni_id: s(x.id, 60), name: s(x.name, 160), category: s(x.category, 120),
    deadline: /^\d{4}-\d\d-\d\d$/.test(x.deadline) && !isNaN(Date.parse(x.deadline)) ? x.deadline : null,
    missing: Array.isArray(x.missing) ? x.missing.slice(0, 20).map(m => s(m, 80)) : [],
  }])).values()];
  const db = admin();
  ok(await db.from('saved_unis').delete().eq('user_id', id));
  if (rows.length) ok(await db.from('saved_unis').upsert(rows));
  return json({ saved: rows.length });
});
