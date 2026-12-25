import { admin } from '@/lib/db.js';

/* Память о человеке: короткие факты из разговоров. Человек видит их в настройках и может стереть */
export const MAX = 40;
const BAD = [/[^\s@]+@[^\s@]+/, /\d[\d\s()-]{6,}\d/, /https?:|www\./i, /паспорт|passport|төлқұжат|ИИН|\bIIN\b|СНИЛС|виз[аы] отказ|пароль|password|құпиясөз/i,
  /болезн|болею|диагноз|депресс|инвалид|беремен|таблетк|психолог|суицид|disease|diagnos|depress|disab|pregnan|suicid|ауру|диагнозы/i,
  /религи|мусульман|христиан|православ|иудей|атеист|ислам|religio|muslim|christian|jewish|atheis|дін(і|дар)?\b/i,
  /политик|партия|оппозици|politic|party member|национальность|ethnic|ориентаци|\bgay\b|lesbian|transgender/i, /судим|развод|алкогол|наркот|criminal|divorc|alcohol|drug/i];
export const clean = v => { const t = String(v ?? '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().slice(0, 200); return t.length < 4 || BAD.some(x => x.test(t)) ? '' : t; };
/* таблицы ещё нет, значит и памяти нет: ИИ работает дальше */
export const list = async uid => { const { data } = await admin().from('ai_memory').select('id,fact,created_at').eq('user_id', uid).order('created_at', { ascending: false }).limit(MAX); return data || []; };
const key = s => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
export async function add(uid, v) {
  const fact = clean(v);
  if (!fact) return { saved: false, why: 'это не сохраняем' };
  const l = await list(uid);
  if (l.some(x => key(x.fact) === key(fact))) return { saved: true, why: 'уже помню' };
  const { error } = await admin().from('ai_memory').insert({ user_id: uid, fact });
  if (error) return { saved: false, why: 'память пока выключена' };
  if (l.length >= MAX) await admin().from('ai_memory').delete().eq('id', l.at(-1).id);
  return { saved: true };
}
export const drop = async (uid, id) => { let q = admin().from('ai_memory').delete().eq('user_id', uid); if (id) q = q.eq('id', id); return !(await q).error; };
