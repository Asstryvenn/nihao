import { route, json, fail, body } from '@/lib/http.js';
import { me } from '@/lib/session.js';
import { admin } from '@/lib/db.js';
import { over } from '@/lib/limit.js';
import { aiOn } from '@/lib/ai/models.js';
import { check, clean } from '@/lib/ai/train.js';

export const maxDuration = 60;
/* Лайк или дизлайк. Сохраняем пару «вопрос, ответ» без имени и без ссылки на аккаунт. Снял оценку, запись исчезла */
export const POST = route(async req => {
  const p = await me(); if (!p) return fail('Нужен вход', 401);
  const b = await body(req, 80_000), v = b.v === 1 ? 'like' : b.v === -1 ? 'dislike' : null;
  const t = v ? check(b.k, String(b.i ?? ''), String(b.o ?? '')) : check(b.k);
  if (!t) return fail('Оценка устарела', 400, { code: 'old' });
  const db = admin();
  if (!v) { await db.from('ai_training_logs').delete().eq('id', t.i).eq('is_reference', false); return json({ ok: true }); }
  if (await over('ai:f:' + p.id, 30, 86400)) return fail('Хватит оценок на сегодня', 429, { code: 'limit' });
  const { data: was } = await db.from('ai_training_logs').select('id').eq('id', t.i).maybeSingle();
  if (was) { await db.from('ai_training_logs').update({ user_feedback: v }).eq('id', t.i); return json({ ok: true }); }
  if (!aiOn()) return fail('ИИ выключен', 503, { code: 'off' });
  /* не смогли вычистить личное, значит не сохраняем совсем */
  const c = await clean(p, String(b.i), String(b.o)).catch(() => null);
  if (!c) return json({ ok: true, saved: false });
  const { error } = await db.from('ai_training_logs').insert({ id: t.i, task_type: t.t, system_prompt_version: t.v, user_input: c[0].slice(0, 14_000), assistant_output: c[1].slice(0, 20_000), user_feedback: v });
  return json({ ok: true, saved: !error });
});
