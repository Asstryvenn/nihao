/* Правки контента из админки. Каждое поле проверяем и чистим от разметки: сайт вставляет их в страницу */
const line = (v, n) => String(v ?? '').replace(/[<>]/g, '').replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, n);
/* в задачах знаки «больше» и «меньше» нужны, поэтому их не вырезаем, а экранируем */
const math = (v, n) => String(v ?? '').replace(/[\u0000-\u0009\u000b-\u001f]+/g, ' ').trim().slice(0, n).replace(/&(?!lt;|gt;|amp;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const link = v => { try { const u = new URL(String(v || '')); return ['https:', 'http:'].includes(u.protocol) && !/["'<>\s]/.test(u.href) ? u.href.slice(0, 400) : ''; } catch { return ''; } };
const num = (v, a, b) => { const n = Math.round(+v); return v !== '' && v != null && n >= a && n <= b ? n : null; };
const date = v => (/^\d{4}-\d\d-\d\d$/.test(v || '') && !isNaN(Date.parse(v)) ? v : '');
const need = (o, ...k) => k.every(x => (Array.isArray(o[x]) ? o[x].length : o[x] || o[x] === 0));
export const KINDS = {
  uni(d) {
    const o = { name: line(d.name, 120), en: line(d.en, 120), zh: line(d.zh, 60), city: line(d.city, 60), url: link(d.url), min: num(d.min, 0, 1e6), minEn: num(d.minEn, 0, 1e6), dl: date(d.dl), dlt: line(d.dlt, 300), dls: link(d.dls), grants: (Array.isArray(d.grants) ? d.grants : []).slice(0, 12).map(g => [line(g?.[0], 80), line(g?.[1], 300)]).filter(g => g[0]) };
    return need(o, 'name', 'en') ? o : null;
  },
  prof(d) {
    const o = { u: line(d.u, 20), n: line(d.n, 80), zh: line(d.zh, 20), t: line(d.t, 80) || 'Professor', un: line(d.un, 120), f: ['it', 'eng', 'med', 'eco', 'phys', 'chem'].includes(d.f) ? d.f : 'it', tp: (Array.isArray(d.tp) ? d.tp : []).map(x => line(x, 80)).filter(Boolean).slice(0, 8), em: /^[^\s@<>"']+@[^\s@<>"']+\.[a-z]{2,}$/i.test(d.em || '') ? String(d.em).slice(0, 120) : '', src: link(d.src), site: link(d.site), gs: link(d.gs) };
    return need(o, 'u', 'n', 'un', 'src') ? o : null;
  },
  q(d) {
    const o = { subject: ['math', 'physics', 'chem', 'zh'].includes(d.subject) ? d.subject : '', topic: line(d.topic, 80), q: math(d.q, 1200), en: math(d.en, 1200), o: (Array.isArray(d.o) ? d.o : []).slice(0, 4).map(x => math(x, 300)), w: (Array.isArray(d.w) ? d.w : []).slice(0, 4).map(x => math(x, 400)), fast: math(d.fast, 1500), src: link(d.src) };
    while (o.w.length < 4) o.w.push('');
    return need(o, 'subject', 'topic', 'q', 'fast') && o.o.length === 4 && o.o.every(Boolean) && new Set(o.o).size === 4 ? o : null;
  },
  hsk(d) {
    const o = { w: line(d.w, 12), p: line(d.p, 60), ru: line(d.ru, 160), en: line(d.en, 160), l: num(d.l, 1, 9) };
    return need(o, 'w', 'p', 'ru', 'en', 'l') && /[\u3400-\u9fff]/.test(o.w) ? o : null;
  },
};
export const idOk = v => typeof v === 'string' && v.length > 0 && v.length <= 160 && !/["'<>`\\\u0000-\u001f]/.test(v);
