import { kb, nextRound, topicName } from './kb.js';
import { list } from './memory.js';
import { wrap } from './prompts.js';

/* Всё, что ИИ знает об ученике. Берём из базы по сессии: чужой профиль так не прочитать.
   st: то же состояние, что лежит в браузере, оно приходит в profiles.data. Каждое поле проверяем */
const num = (v, a, b) => { const n = parseFloat(String(v ?? '').replace(',', '.')); return n >= a && n <= b ? n : null; };
const obj = v => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}), arr = v => (Array.isArray(v) ? v : []);
export const line = (v, n) => String(v ?? '').replace(/[<>]/g, '').replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, n);
const LV = { bach: 'бакалавриат', mast: 'магистратура', phd: 'докторантура', lang: 'языковой год' }, KIND = { d: 'Dream', t: 'Target', s: 'Safety' };
const ACH = { olymp: 'олимпиады', proj: 'проекты', sport: 'спорт', vol: 'волонтёрство', job: 'работа или стажировка', pub: 'публикации' }, DIR = { it: 'IT и ИИ', biz: 'бизнес', eng: 'инженерия', med: 'медицина', hum: 'гуманитарные' };
const iso = d => d.toISOString().slice(0, 10), ago = n => iso(new Date(Date.now() - n * 864e5));
export const kindOf = ch => (ch < 40 ? 'd' : ch < 75 ? 't' : 's');

/* слабые темы за 14 дней: журнал по дням st.sn.td, а если он пуст, общий счёт по теме */
export function topics(k, st) {
  const td = obj(obj(st.sn).td), a = {}, from = ago(14);
  for (const [d, v] of Object.entries(td).slice(-40)) if (d >= from) for (const [t, x] of Object.entries(obj(v))) if (k.th[t] && Array.isArray(x)) { a[t] ??= [0, 0]; a[t][0] += num(x[0], 0, 5000) || 0; a[t][1] += num(x[1], 0, 5000) || 0; }
  const all = Object.entries(obj(obj(st.prep).t)).filter(([t, x]) => k.th[t] && Array.isArray(x)).map(([t, x]) => ({ t, n: num(x[0], 0, 1e5) || 0, ok: num(x[1], 0, 1e5) || 0 }));
  const fresh = Object.entries(a).map(([t, x]) => ({ t, n: x[0], ok: x[1] })), pc = x => Math.round(x.ok / Math.max(1, x.n) * 100);
  const src = fresh.some(x => x.n > 2) ? fresh : all;
  return { recent: src === fresh, weak: src.filter(x => x.n > 2 && pc(x) < 75).map(x => ({ t: x.t, n: x.n, p: pc(x) })).sort((x, y) => x.p - y.p).slice(0, 5), all: all.map(x => ({ t: x.t, n: x.n, p: pc(x) })), today: Object.values(obj(td[iso(new Date())])).reduce((n, x) => n + (num(x?.[0], 0, 5000) || 0), 0) };
}
export async function student(p, { est } = {}) {
  const k = await kb(), st = obj(p.data), a = obj(st.ank), pr = obj(st.prep), sn = obj(st.sn), E = obj(est);
  const lv = LV[a.lv] ? a.lv : 'bach', T = topics(k, st), hsk = num(a.hsk, 1, 9), days = arr(pr.days).filter(d => /^\d{4}-\d\d-\d\d$/.test(d)).sort();
  let streak = 0; for (let i = days.at(-1) === iso(new Date()) ? 0 : 1; days.includes(ago(i)); i++) streak++;
  const favs = arr(st.fav).slice(0, 30).map(id => k.u.find(u => u.id === id)).filter(Boolean).map(u => {
    const ch = num(E[u.id], 1, 99), r = nextRound(u), tr = obj(obj(st.trk)[u.id]);
    return { id: u.id, u, ch, kind: KIND[obj(st.lst)[u.id]] ? st.lst[u.id] : ch ? kindOf(ch) : '', next: r, docs: arr(tr.d).length, step: num(tr.s, 0, 4) || 0 };
  }).sort((x, y) => (x.next?.days ?? 9e3) - (y.next?.days ?? 9e3));
  const due = Object.values(obj(st.hsk)).filter(x => Array.isArray(x) && x[1] && String(x[1]) <= iso(new Date())).length;
  return {
    k, st, lv, T, favs, streak, hsk, due, sn, name: line(p.name, 40).split(/\s+/)[0] || '', full: line(p.name, 40), country: line(sn.co, 40), dir: DIR[a.dir] ? a.dir : '',
    gpa: num(a.gpa, 0, 100), sys: ['4', '100'].includes(String(a.sys)) ? String(a.sys) : '5', ie: num(a.ie, 1, 9), hskp: num(a.hskp, 1, 300), cv: num(a.cv, 0, 100), plan: a.cp === 'plan',
    ln: ['zh', 'en'].includes(a.ln) ? a.ln : '', bud: a.bud, ach: arr(a.ach).filter(x => ACH[x]).map(x => ACH[x]), about: line(a.txt, 1200),
    mocks: arr(pr.mock).slice(-5).map(m => ({ s: line(m?.s, 20), p: num(m?.p, 0, 100), d: line(m?.d, 10) })).filter(m => m.p != null), solved: num(pr.n, 0, 1e6) || 0, right: num(pr.ok, 0, 1e6) || 0,
    essay: String(st.essay || '').trim(), er: obj(sn.er), exam: /^\d{4}-\d\d-\d\d$/.test(obj(st.plan).date || '') ? st.plan.date : '', words: Object.keys(obj(st.hsk)).length,
  };
}
const wc = t => (t.match(/[\p{L}\p{N}]+/gu) || []).length;
/* текст для модели: коротко, по строке на тему */
export async function buildUserContext(p, { est, lang, essay = true, s } = {}) {
  s ??= await student(p, { est });
  const mem = s.sn.mem === 0 ? [] : await list(p.id), nm = t => topicName(s.k, t, 'ru');
  const l = [
    `Имя: ${s.name || 'не указано'}. Страна: ${s.country || 'не указана'}.`,
    `Цель: ${LV[s.lv]}${s.dir ? ', ' + DIR[s.dir] : ''}. Язык обучения: ${{ zh: 'китайский', en: 'английский' }[s.ln] || 'любой'}. Бюджет: ${s.bud === 'grant' ? 'нужен полный грант' : /^\d+$/.test(s.bud) ? `до ${s.bud} тыс. юаней в год` : 'не ограничен'}.`,
    `Средний балл: ${s.gpa != null ? `${s.gpa} из ${s.sys}` : 'не указан'}. IELTS: ${s.ie ?? 'нет'}. HSK: ${s.hsk ? `${s.hsk}${s.hskp ? `, ${s.hskp} баллов` : ''}` : 'нет'}. CSCA: ${s.cv != null ? s.cv + (s.plan ? ' (это план, экзамен ещё не сдан)' : '') : 'не сдавал'}.`,
    s.ach.length || s.about ? `Достижения: ${s.ach.join(', ') || 'не отмечены'}.${s.about ? ` О себе: ${s.about}` : ''}` : '',
    `Задачи CSCA: решено ${s.solved}${s.solved ? `, верно ${Math.round(s.right / s.solved * 100)}%` : ''}. Пробники: ${s.mocks.map(m => `${m.s} ${m.p}%`).join(', ') || 'ещё не было'}. Дней подряд: ${s.streak}.${s.exam ? ` Экзамен по плану: ${s.exam}.` : ''}`,
    `Слабые темы${s.T.recent ? ' за 14 дней' : ''}: ${s.T.weak.map(x => `${nm(x.t)} ${x.p}% (${x.n} задач)`).join('; ') || 'данных пока мало'}.`,
    `HSK: слов в повторении ${s.words}, пора повторить ${s.due}.`,
    `Мои вузы: ${s.favs.slice(0, 12).map(f => `${f.u.name} [${f.id}]${f.kind ? ` ${KIND[f.kind]}` : ''}${f.ch ? `, шанс ${f.ch}% (оценка Feiluna)` : ''}, ${f.next ? `срок ${f.next.date}, через ${f.next.days} дн.` : 'сроки этого набора прошли'}, документов ${f.docs}/9`).join('; ') || 'список пуст'}.`,
    s.essay ? `Черновик эссе: ${wc(s.essay)} слов${s.er.p != null ? `, последняя проверка ${num(s.er.p, 0, 100) ?? '?'} из 100` : ', ещё не проверен ИИ'}.${essay ? ` Начало: ${s.essay.slice(0, 700)}` : ''}` : 'Черновика эссе нет.',
    mem.length ? `Из прошлых разговоров: ${mem.slice(0, 25).map(m => m.fact).join('; ')}.` : '',
  ].filter(Boolean).join('\n');
  return wrap('профиль_ученика', l);
}
