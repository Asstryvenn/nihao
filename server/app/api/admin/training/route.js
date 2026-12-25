import { json, fail, body, uuid } from '@/lib/http.js';
import { admin, ok } from '@/lib/db.js';
import { guard, log, NOSQL } from '@/lib/admin.js';
import { settings } from '@/lib/settings.js';
import { modelOf, deepOf, ftOf } from '@/lib/ai/models.js';
import { TASKS, forget, anon } from '@/lib/ai/train.js';
import { system, VERSION } from '@/lib/ai/prompts.js';

const PART = { chat: ['chat', 'fast'], tutor: ['tutor', 'full'], essay: ['essay'], email: ['email'], chances: ['chances'] };
const F = 'id,task_type,system_prompt_version,user_input,assistant_output,user_feedback,is_reference,created_at', cut = (v, n) => String(v ?? '').replace(/\u0000/g, '').trim().slice(0, n);
const pick = (q, u) => { const t = u.get('task'), f = u.get('f'); if (TASKS.includes(t)) q = q.eq('task_type', t); if (f === 'like' || f === 'dislike') q = q.eq('user_feedback', f); if (f === 'ref') q = q.eq('is_reference', true); return q; };
/* Лучшие диалоги для обучения: список, фильтры и выгрузка в JSONL */
export const GET = guard(async (req, ctx) => {
  const u = new URL(req.url).searchParams, s = await settings(true), db = admin();
  if (u.get('jsonl')) {
    const { data, error } = await pick(db.from('ai_training_logs').select(F), new URLSearchParams({ task: u.get('task') || '' })).order('created_at', { ascending: false }).limit(5000);
    if (error) return NOSQL();
    const good = data.filter(r => r.is_reference || r.user_feedback === 'like');
    await log(ctx.me, 'ai_export', u.get('task') || 'all', { n: good.length });
    const line = r => JSON.stringify({ messages: [{ role: 'system', content: system({ ai: { prompt: s.ai.prompt } }, PART[r.task_type] || ['chat'], { lang: 'ru' }) }, { role: 'user', content: r.user_input }, { role: 'assistant', content: r.assistant_output }] });
    return new Response(good.map(line).join('\n') + (good.length ? '\n' : ''), { headers: { 'content-type': 'application/jsonl; charset=utf-8', 'cache-control': 'no-store', 'content-disposition': `attachment; filename="feiluna-${u.get('task') || 'all'}-${new Date().toISOString().slice(0, 10)}.jsonl"`, 'x-count': String(good.length) } });
  }
  const off = Math.max(0, parseInt(u.get('off')) || 0), { data, error } = await pick(db.from('ai_training_logs').select(F), u).order('created_at', { ascending: false }).range(off, off + 20);
  if (error) return NOSQL();
  const { data: all } = await db.from('ai_training_logs').select('task_type,user_feedback,is_reference').limit(5000);
  return json({ list: data.slice(0, 20), more: data.length > 20, tasks: TASKS, version: VERSION, n: { like: (all || []).filter(x => x.user_feedback === 'like').length, dislike: (all || []).filter(x => x.user_feedback === 'dislike').length, ref: (all || []).filter(x => x.is_reference).length }, ft: s.ai.ft || '', ft_on: !!ftOf(s), fast: modelOf(s), deep: deepOf(s) });
});
/* эталон: админ проверил ответ, поправил или написал свой */
export const PUT = guard(async (req, ctx) => {
  const b = await body(req, 80_000), db = admin(), id = uuid(b.id), i = cut(b.input, 14_000), o = cut(b.output, 20_000);
  if (id && typeof b.ref === 'boolean' && b.output === undefined) { const { error } = await db.from('ai_training_logs').update({ is_reference: b.ref }).eq('id', id); if (error) return NOSQL(); } else {
    if (i.length < 3 || o.length < 3) return fail('Заполни вопрос и ответ');
    const v = { user_input: anon(i), assistant_output: anon(o), is_reference: true };
    if (id) ok(await db.from('ai_training_logs').update(v).eq('id', id)); else {
      if (!TASKS.includes(b.task)) return fail('Выбери раздел');
      const { error } = await db.from('ai_training_logs').insert({ ...v, task_type: b.task, system_prompt_version: VERSION }); if (error) return NOSQL();
    }
  }
  forget(); await log(ctx.me, 'ai_reference', id || 'new');
  return json({ ok: true });
});
export const DELETE = guard(async (req, ctx) => {
  const id = uuid((await body(req, 500)).id); if (!id) return fail('Нет записи');
  ok(await admin().from('ai_training_logs').delete().eq('id', id)); forget(); await log(ctx.me, 'ai_log_delete', id);
  return json({ ok: true });
});
