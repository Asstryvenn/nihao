/* Память Feiluna AI о вузах, профессорах и CSCA. Собирается из тех же файлов, что и сайт, копий руками не держим.
   Пишет server/kb.json: его читает только сервер (lib/ai/kb.js) */
import { readFileSync, writeFileSync } from 'node:fs';
import { load } from './seo.mjs';

const plain = h => String(h).replace(/<li>/g, '\n- ').replace(/<\/(p|h\d|ul|ol|tr)>/g, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/[ \t]+/g, ' ').replace(/\n{2,}/g, '\n').trim();

export function kb({ from, profs, to }) {
  const D = load(from), js = f => JSON.parse(readFileSync(`${from}/data/${f}.json`, 'utf8')), N = js('unis'), C = js('csca_tasks'), CE = js('csca_en');
  const u = D.U.map(x => {
    const X = D.UX[x.id] || {};
    return {
      id: x.id, name: x.name, short: x.short, en: D.EN[x.id] || x.en, zh: x.zh, city: x.city, cityEn: N.city[x.city] || x.city, qs: x.qs || null,
      min: x.min || null, minEn: x.minEn || null, dorm: x.dorm || null, langs: x.langs, hsk: x.hsk || '', hskMin: x.hskMin || null,
      rounds: (X.r?.length ? X.r : x.dl ? [[x.dl[0], 'Приём заявок']] : []).map(r => [r[0], r[1]]), res: X.res || '', note: x.note || '', apply: X.ap || null,
      grants: X.gr?.length ? X.gr.map(g => [g[0], g[1], g[2], g[3]]) : x.grants.map(g => [g[0], g[1]]), csc: x.grants.some(g => g[0] === 'CSC'),
      progs: (X.p || []).map(p => ({ field: p[0], name: p[1], lang: p[2], years: p[3], fee: p[4] || null, req: p[5] })), plus: X.plus || [], minus: X.minus || [], fit: X.fit || '', url: x.url,
    };
  });
  const zh = new Set(u.map(x => x.zh));
  /* справочник Минобразования: только официальные поля и цены, если мы их нашли */
  const d = N.d.filter(r => !zh.has(r[1])).map(r => { const f = N.fee[r[1]]; return [r[0], r[1], r[6] || '', r[7], N.city[r[7]] || '', r[2], r[5] || '', r[8] ? 1 : 0, r[12] & 1 ? '985' : r[12] & 2 ? '211' : r[12] & 4 ? 'Double First-Class' : '', r[14] ? 1 : 0, r[11] || '', f ? { y: f.y, p: f.p, l: f.l, d: f.d, u: f.u } : 0]; });
  const th = {}, q = [], n = {};
  for (const t of C.topics) { const k = t.subject + ':' + t.topic, e = CE[k] || {}; th[k] = { en: D.T('en', t.topic), kk: D.T('kk', t.topic), idea: t.theory.idea, formulas: t.theory.formulas, traps: t.theory.traps, check: t.theory.check, trapsEn: e.theory?.traps || null }; }
  for (const t of C.tasks) { const k = t.subject + ':' + t.topic, i = n[k] = (n[k] ?? -1) + 1; q.push({ id: `${t.subject}|${t.topic}|x${i}`, k, q: t.q, en: t.en, o: t.o, w: t.w, fast: t.fast || '', trap: t.trap || '' }); }
  const docs = [...D.GUIDES.map(g => ({ t: g.t, h: '#gayd-' + g.id, b: plain(g.b) })), ...D.FAQ.map(f => ({ t: f[0], h: '#voprosy', b: plain(f[1]) }))];
  const o = { made: new Date().toISOString().slice(0, 10), fields: Object.fromEntries(Object.entries(D.PD).map(([k, v]) => [k, v[0]])), city: N.city, u, d, p: profs, th, q, docs };
  writeFileSync(to, JSON.stringify(o));
  return { u: u.length, d: d.length, p: profs.length, th: Object.keys(th).length, q: q.length, docs: docs.length, kb: Math.round(JSON.stringify(o).length / 1024) };
}
