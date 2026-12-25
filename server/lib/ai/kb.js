import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { admin } from '@/lib/db.js';

/* База знаний: файл собирает scripts/kb.mjs из данных сайта, поверх ложатся правки из админки (таблица content) */
const f = join(process.cwd(), 'kb.json');
let base = null, cur = null, at = 0;
const read = () => (base ??= JSON.parse(readFileSync(f, 'utf8')));
export const nrm = s => String(s ?? '').toLowerCase().replace(/ё/g, 'е').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
export async function kb() {
  if (cur && Date.now() - at < 60_000) return cur;
  const k = read(), { data } = await admin().from('content').select('kind,id,data,hidden').in('kind', ['uni', 'prof', 'q']).limit(2000);
  const up = (a, kind, fix) => { const m = new Map(a.map(x => [x.id, x])); for (const r of data || []) if (r.kind === kind) { if (r.hidden) m.delete(r.id); else { const v = fix(m.get(r.id), r.data || {}, r.id); if (v) m.set(r.id, v); } } return [...m.values()]; };
  cur = {
    ...k,
    u: up(k.u, 'uni', (o, d) => o && { ...o, name: d.name || o.name, en: d.en || o.en, min: d.min ?? o.min, minEn: d.minEn ?? o.minEn, url: d.url || o.url, note: d.dlt || o.note, grants: d.grants?.length ? d.grants : o.grants, csc: d.grants?.length ? d.grants.some(g => /CSC/i.test(g[0])) : o.csc, rounds: d.dl ? [[d.dl, 'Приём заявок'], ...o.rounds.filter(r => r[0] > d.dl)] : o.rounds }),
    p: up(k.p, 'prof', (o, d, id) => ({ ...o, ...d, id })),
    q: up(k.q, 'q', (o, d, id) => ({ id, k: `${d.subject}:${d.topic}`, q: d.q, en: d.en, o: d.o, w: d.w, fast: d.fast, trap: '' })),
  };
  at = Date.now();
  return cur;
}
const DAY = 864e5, endOf = d => Date.parse(d + 'T15:59:59Z'); // конец дня по Пекину
export const daysTo = d => Math.ceil((endOf(d) - Date.now()) / DAY);
export const nextRound = u => { const r = u.rounds.find(x => endOf(x[0]) > Date.now()); return r ? { date: r[0], what: r[1], days: daysTo(r[0]) } : null; };
export const cityOf = (k, v) => { const n = nrm(v); if (!n) return ''; for (const [ru, en] of Object.entries(k.city)) if (nrm(ru) === n || nrm(en) === n) return ru; const h = Object.entries(k.city).find(([ru, en]) => n.length > 3 && (nrm(ru).startsWith(n.slice(0, 5)) || nrm(en).startsWith(n))); return h ? h[0] : null; };
export const uniOf = (k, v) => { const n = nrm(v); if (!n) return null; return k.u.find(u => u.id === v || [u.en, u.name, u.short, u.zh].some(x => nrm(x) === n)) || (n.length > 3 ? k.u.find(u => [u.en, u.name, u.zh].some(x => nrm(x).includes(n))) : null) || null; };
export const topicOf = (k, v) => { const n = nrm(String(v).split(':').at(-1)); return Object.keys(k.th).find(x => x === v) || Object.keys(k.th).find(x => [x.split(/:(.*)/)[1], k.th[x].en, k.th[x].kk].some(y => nrm(y) === n)) || (n.length > 3 && Object.keys(k.th).find(x => [x.split(/:(.*)/)[1], k.th[x].en].some(y => nrm(y).includes(n)))) || ''; };
export const topicName = (k, key, lang) => { const t = k.th[key], ru = String(key).split(/:(.*)/)[1] || key; return lang === 'ru' || !t ? ru : (lang === 'kk' ? t.kk : t.en) || ru; };
