import { rankProfs } from './match.js';
import { kb, nrm, nextRound, daysTo, cityOf, uniOf, topicOf, topicName } from './kb.js';
import { topics, line } from './context.js';
import { add } from './memory.js';

/* Инструменты, которые модель зовёт сама. Кто ученик, решает сессия, а не модель: чужой id сюда не передать */
const STR = d => ({ type: ['string', 'null'], description: d });
const FIELDS = ['it', 'ai', 'biz', 'eng', 'med', 'arch', 'ir'];
const def = (name, description, properties) => ({ type: 'function', function: { name, description, strict: true, parameters: { type: 'object', properties, required: Object.keys(properties), additionalProperties: false } } });
const DEFS = {
  search_universities: def('search_universities', 'Ищет вузы Китая в базе сайта. Подробно описаны 20 вузов (цены, гранты, сроки, требования), остальные есть в справочнике без цен. Зови перед любым советом о вузах.', {
    query: STR('Название вуза на любом языке или null'), city: STR('Город по-английски или null'), major: { type: ['string', 'null'], enum: [...FIELDS, null], description: 'Направление: it, ai, biz бизнес, eng инженерия, med медицина, arch архитектура, ir гуманитарные' },
    grant: { type: ['boolean', 'null'], description: 'true: только с грантом' }, noHsk: { type: ['boolean', 'null'], description: 'true: только программы на английском, без HSK' },
  }),
  get_university_deadlines: def('get_university_deadlines', 'Сроки подачи, документы и условия вуза по id из search_universities или по названию.', { universityId: { type: 'string' } }),
  get_user_weak_topics: def('get_user_weak_topics', 'Слабые темы этого ученика по CSCA за 14 дней: процент верных и ловушки каждой темы.', {}),
  get_csca_question_explanation: def('get_csca_question_explanation', 'Проверенный разбор задачи CSCA по id или теория и задача по теме.', { questionId: STR('id задачи или null'), topic: STR('Тема CSCA, если id нет, иначе null') }),
  search_professors: def('search_professors', 'Профессора вузов Китая: кафедра, темы и свежие статьи.', { university: STR('id или название вуза, или null'), topic: STR('Термины по-английски через запятую или null') }),
  search_guides: def('search_guides', 'Гайды сайта: грант CSC, виза X1, документы, деньги, CSCA.', { query: { type: 'string' } }),
  save_user_memory: def('save_user_memory', 'Запоминает один факт об ученике для будущих разговоров. Не для здоровья, религии, политики, контактов и документов.', { fact: { type: 'string', description: 'Короткая фраза в третьем лице' } }),
};
/* без доступа к своим данным инструментов о человеке нет совсем */
export const toolsFor = ({ mine, mem }) => Object.entries(DEFS).filter(([k]) => (k === 'get_user_weak_topics' ? mine : k === 'save_user_memory' ? mine && mem : true)).map(x => x[1]);

const card = u => ({ id: u.id, name: u.en, name_ru: u.name, city: u.cityEn, qs: u.qs, tuition_cn_from: u.min, tuition_en_from: u.minEn, hsk: u.hsk || null, grants: u.grants.map(g => g.slice(0, 2).join(': ')), next_deadline: nextRound(u) || 'сроки этого набора прошли', link: '#vuz-' + u.id });
const RUN = {
  async search_universities(a) {
    const k = await kb(), one = a.query ? uniOf(k, a.query) : null;
    if (one) return { v: one, out: { found: [{ ...card(one), programmes: one.progs, fit: one.fit, plus: one.plus, minus: one.minus, note: one.note, site: one.url }] } };
    const city = a.city ? cityOf(k, a.city) : '', q = nrm(a.query);
    const l = k.u.filter(u => (!a.city || u.city === city) && (!a.major || u.progs.some(p => p.field === a.major && (!a.noHsk || p.lang === 'EN'))) && (!a.grant || u.grants.length) && (!a.noHsk || u.minEn) && !q);
    const d = l.length < 4 && (a.city || q) && !a.noHsk && !a.major ? k.d.filter(r => (!a.city || r[3] === city) && r[7] && (!a.grant || r[9]) && (!q || nrm(r[0] + ' ' + r[1] + ' ' + r[2]).includes(q))).sort((x, y) => (y[8] ? 1 : 0) - (x[8] ? 1 : 0)).slice(0, 8).map(r => ({ name: r[0], zh: r[1], city: r[4], status: r[8] || null, csc: !!r[9], site: r[6], ...(r[11] ? { data: r[11] } : { data: 'цен и сроков в базе нет, смотреть на сайте вуза' }) })) : [];
    return { n: l.length + d.length, out: { found: l.slice(0, 10).map(u => ({ ...card(u), programmes: u.progs.filter(p => !a.major || p.field === a.major).slice(0, 4) })), directory: d, note: l.length || d.length ? undefined : 'Ничего не нашлось. Скажи это прямо и предложи смягчить условия.' } };
  },
  async get_university_deadlines(a) {
    const k = await kb(), u = uniOf(k, a.universityId);
    if (!u) return { out: { error: 'Такого вуза в подробной базе нет. Срок смотреть на официальном сайте.' } };
    return { v: u, out: { id: u.id, name: u.en, rounds: u.rounds.map(r => ({ date: r[0], what: r[1], days_left: daysTo(r[0]) })), results: u.res, application_fee_cny: u.apply, language: u.hsk, grants: u.grants.map(g => g.filter(x => x != null).join('; ')), note: u.note, official_site: u.url, link: '#vuz-' + u.id } };
  },
  async get_user_weak_topics(_, c) {
    const k = await kb(), T = topics(k, c.p.data || {});
    return { n: T.weak.length, topics: T.weak, out: { period: T.recent ? '14 дней' : 'за всё время', weak: T.weak.map(x => ({ topic: topicName(k, x.t, c.lang), percent_right: x.p, solved: x.n, traps: k.th[x.t].traps.slice(0, 3) })), note: T.weak.length ? undefined : 'Данных мало: пусть решит 10 задач в #bank' } };
  },
  async get_csca_question_explanation(a, c) {
    const k = await kb(), q = a.questionId && k.q.find(x => x.id === a.questionId), t = q ? q.k : topicOf(k, a.topic || a.questionId || '');
    if (!t) return { out: { error: 'Задачи и темы с таким названием в базе нет' } };
    const h = k.th[t] || {}, e = q || k.q.find(x => x.k === t);
    return { topic: t, out: { topic: topicName(k, t, c.lang), idea: h.idea?.slice(0, 2), formulas: h.formulas, traps: h.traps, question: e && { id: e.id, text: c.lang === 'ru' ? e.q : e.en || e.q, options: e.o, answer: e.o[0], solution: e.w.filter(Boolean), fast_way: e.fast, trap: e.trap } } };
  },
  async search_professors(a, c) {
    const k = await kb(), u = a.university ? uniOf(k, a.university) : null, un = nrm(a.university), seen = {};
    const inUni = p => !a.university || (u ? p.u === u.id : nrm(p.ue || '').includes(un));
    const all = a.topic ? rankProfs(k.p, String(a.topic).split(/[,;]/).slice(0, 6), '', 400).l.map(x => x.p) : k.p;
    const l = all.filter(inUni).filter(p => c.pro || (seen[p.u] = (seen[p.u] || 0) + 1) <= 3);
    return { n: l.length, out: { found: l.slice(0, 10).map(p => ({ name: p.n, university: p.ue || k.u.find(x => x.id === p.u)?.en, department: p.un, topics: p.tp, recent_paper: p.pp?.[0]?.[0], page: p.site || p.src })), link: '#profs', note: c.pro ? undefined : 'Показана часть базы, вся база в Pro' } };
  },
  async search_guides(a) {
    const k = await kb(), w = nrm(a.query).split(' ').filter(x => x.length > 2).map(x => x.slice(0, 5));
    const l = k.docs.map(d => [w.filter(x => nrm(d.t + ' ' + d.b).includes(x)).length + (w.some(x => nrm(d.t).includes(x)) ? 1 : 0), d]).filter(x => x[0]).sort((x, y) => y[0] - x[0]).slice(0, 3);
    return { n: l.length, doc: l[0]?.[1].t, out: { found: l.map(x => ({ title: x[1].t, text: x[1].b.slice(0, 1800), link: x[1].h })) } };
  },
  async save_user_memory(a, c) { const r = await add(c.p.id, a.fact); return { fact: r.saved ? line(a.fact, 90) : '', out: r }; },
};
/* шаг для человека: [что делаю, что нашёл]. Имя инструмента переводит браузер */
export async function runTool(name, json, c) {
  let a = {}; try { a = JSON.parse(json || '{}'); } catch {}
  if (!Object.hasOwn(RUN, name)) return { step: null, text: '{"error":"нет такого инструмента"}' };
  try {
    const r = await RUN[name](a, c);
    const v = r.v ? r.v[c.lang === 'ru' ? 'short' : 'en'] || r.v.en : r.topics ? r.topics.map(x => topicName(c.k, x.t, c.lang)).join(', ') : r.topic ? topicName(c.k, r.topic, c.lang) : r.fact ?? r.doc ?? (r.n != null ? String(r.n) : '');
    return { step: name === 'save_user_memory' && !r.fact ? null : [name, String(v).slice(0, 90)], text: JSON.stringify(r.out).slice(0, 14_000) };
  } catch (e) { console.error('tool', name, e); return { step: null, text: '{"error":"инструмент сейчас не отвечает"}' }; }
}
