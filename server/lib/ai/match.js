/* Подбор профессоров по теме. Модель только переводит описание проекта в английские термины, ищет и упорядочивает код.
   Причины это настоящие темы и названия статей из базы, ничего не дописывается */
const STOP = new Set('and the for with from into its are was new novel based using use analysis research study studies system systems method methods application applications advanced technique techniques technology technologies development towards toward approach via how their between under high low'.split(' '));
const stem = w => w.replace(/(ies)$/, 'y').replace(/(sses|xes|ches|shes)$/, m => m.slice(0, -2)).replace(/([^s])s$/, '$1').replace(/(ur)(al|e)$/, '$1');
export const words = s => (String(s || '').toLowerCase().replace(/literature (review|triage)|review of (the )?literature/g, '').match(/[a-z0-9]{2,}/g) || []).filter(w => !STOP.has(w)).map(stem);
let idx = null, of = null;
const build = P => {
  const df = new Map(), rows = P.map(p => {
    const parts = [...p.tp.map(t => [t, 3]), ...(p.kw || []).map(t => [t, 2.5]), ...(p.pp || []).map(t => [t[0], 2]), [p.un, 1.2]].map(([t, w]) => [t, w, new Set(words(t))]);
    for (const w of new Set(parts.flatMap(x => [...x[2]]))) df.set(w, (df.get(w) || 0) + 1);
    return { p, parts };
  });
  return { rows, idf: w => Math.log(1 + P.length / (df.get(w) || 0.5)) };
};
export function rankProfs(P, phrases, field, n = 24) {
  if (of !== P) { idx = build(P); of = P; }
  const Q = phrases.map(words).filter(x => x.length).slice(0, 10);
  if (!Q.length) return { n: 0, l: [] };
  /* слово из нескольких терминов это суть темы: для слюны это oral и saliva, а не microbiome */
  const seen = new Map(); for (const q of Q) for (const w of new Set(q)) seen.set(w, (seen.get(w) || 0) + 1);
  const W = w => idx.idf(w) * seen.get(w);
  const pass = lim => {
  const out = [];
  for (const { p, parts } of idx.rows) {
    let s = 0; const hit = new Map();
    for (const q of Q) {
      const all = q.reduce((a, w) => a + W(w), 0); let best = 0, bt = '';
      for (const [t, w, set] of parts) { const got = q.reduce((a, x) => a + (set.has(x) ? W(x) : 0), 0), r = got / all; if (r < lim) continue; const v = got * r * r * w; if (v > best) { best = v; bt = t; } }
      if (best) { s += best; hit.set(bt, (hit.get(bt) || 0) + best); }
    }
    if (s) out.push({ p, s: s * Math.sqrt(hit.size) * (field && p.f !== field ? 0.6 : 1), hit: [...hit].sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => x[0]) });
  }
  out.sort((a, b) => b.s - a.s || (b.p.h || 0) - (a.p.h || 0));
  return out; };
  /* точной темы ни у кого нет: показываем ближайшие */
  let out = pass(0.6); if (out.length < 3) out = pass(0.4);
  const min = (out[0]?.s || 0) * 0.3, l = out.filter(x => x.s >= min);
  return { n: l.length, l: l.slice(0, n) };
}
