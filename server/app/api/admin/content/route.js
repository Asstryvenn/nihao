import { json, fail, body } from '@/lib/http.js';
import { admin, ok } from '@/lib/db.js';
import { guard, log } from '@/lib/admin.js';
import { KINDS, idOk } from '@/lib/content.js';

export const PUT = guard(async (req, ctx) => {
  const b = await body(req, 30_000);
  if (!Object.hasOwn(KINDS, b.kind) || !idOk(b.id)) return fail('Неверный запрос');
  const hidden = b.hidden === true, data = hidden ? {} : KINDS[b.kind](b.data && typeof b.data === 'object' ? b.data : {});
  if (!data) return fail('Заполни обязательные поля');
  ok(await admin().from('content').upsert({ kind: b.kind, id: b.id, data, hidden, updated_at: new Date().toISOString() }));
  await log(ctx.me, hidden ? 'content-hide' : 'content', b.kind + ':' + b.id);
  return json({ ok: true, data });
});
/* убрать правку: вернётся то, что лежит в файлах сайта */
export const DELETE = guard(async (req, ctx) => {
  const b = await body(req, 1000);
  if (!Object.hasOwn(KINDS, b.kind) || !idOk(b.id)) return fail('Неверный запрос');
  ok(await admin().from('content').delete().eq('kind', b.kind).eq('id', b.id));
  await log(ctx.me, 'content-reset', b.kind + ':' + b.id);
  return json({ ok: true });
});
