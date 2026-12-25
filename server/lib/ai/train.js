import { createHash, randomUUID } from 'node:crypto';
import { admin } from '@/lib/db.js';
import { seal, open } from '@/lib/session.js';
import { call, note, NEXT } from './models.js';
import { SKILL, VERSION } from './prompts.js';
import { scrub } from './schemas.js';

/* Журнал для обучения. Пишем только то, что человек сам оценил, без имени, почты и ссылки на аккаунт */
export const TASKS = ['chat', 'tutor', 'essay', 'email', 'chances'];
const h = (i, o) => createHash('sha256').update(i + '\u0000' + o).digest('base64url').slice(0, 24);
/* пропуск на оценку: подтверждает, что пара «вопрос, ответ» настоящая и её никто не подменил */
export const ticket = (task, i, o) => (i && o && i.length <= 14_000 ? { k: seal({ k: 'log', i: randomUUID(), t: task, v: VERSION, h: h(i, o) }, 7 * 86400), i } : null);
export const check = (t, i, o) => { const x = open(t); return x?.k === 'log' && TASKS.includes(x.t) && (i == null || x.h === h(i, o)) ? x : null; };

const re = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const anon = (t, names = []) => {
  let s = String(t);
  for (const n of names) if (n.length > 2) s = s.replace(new RegExp(`(?<![\\p{L}\\p{N}])${re(n)}(?![\\p{L}\\p{N}])`, 'giu'), '[имя]');
  return s.replace(/[^\s@<>()"']+@[^\s@<>()"']+\.[^\s@<>()"']+/g, '[почта]').replace(/(^|[\s(,])@[\w.]{3,}/g, '$1[ник]').replace(/(?:https?:\/\/|www\.|t\.me\/|instagram\.com\/)[^\s)\]"]+/gi, '[ссылка]')
    .replace(/\+?\d[\d\s()-]{8,}\d/g, x => (x.replace(/\D/g, '').length >= 9 ? '[номер]' : x)).replace(/\b[A-ZА-Я]{1,2}\s?\d{7,9}\b/g, '[документ]')
    .replace(/((?:меня зовут|моё имя|мое имя|my name is|i am called|менің атым|атым)\s+)[\p{L}'-]+(\s+[\p{Lu}][\p{L}'-]+)?/giu, '$1[имя]');
};
/* имена родителей, школы и адреса правилами не поймать: их находит модель, а вырезаем мы сами */
export async function clean(p, i, o) {
  const names = String(p.name || '').split(/\s+/), a = anon(i, names), b = anon(o, names);
  const r = await call(NEXT, [{ role: 'system', content: SKILL.scrub }, { role: 'user', content: (a + '\n\n' + b).slice(0, 20_000) }], { max: 700, schema: scrub, signal: AbortSignal.timeout(20_000) });
  if (!r.ok) return null;
  const j = await r.json(); await note(p.id, 'scrub', NEXT, j.usage);
  let l; try { l = scrub.zod.parse(JSON.parse(j.choices[0].message.content)).items; } catch { return null; }
  l = [...new Set(l.map(x => x.trim()).filter(x => x.length > 2 && !x.startsWith('[')))].sort((x, y) => y.length - x.length);
  const f = t => l.reduce((s, x) => s.replaceAll(x, '[личное]'), t);
  return [f(a), f(b)];
}

/* эталонные ответы, которые проверил админ, сразу помогают модели как примеры */
const mem = new Map();
export async function refs(task) {
  const c = mem.get(task);
  if (c && Date.now() - c.at < 60_000) return c.l;
  const { data } = await admin().from('ai_training_logs').select('user_input,assistant_output').eq('task_type', task).eq('is_reference', true).order('created_at', { ascending: false }).limit(3);
  const l = (data || []).filter(r => r.user_input.length + r.assistant_output.length < 5000).slice(0, 2).map(r => ({ i: r.user_input, o: r.assistant_output }));
  mem.set(task, { at: Date.now(), l });
  return l;
}
export const forget = () => mem.clear();
