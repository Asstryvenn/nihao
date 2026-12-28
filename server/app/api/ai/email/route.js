import { route } from '@/lib/http.js';
import { gate, cut, wrap, answer, give, ticket, student, buildUserContext } from '@/lib/ai/brain.js';
import { email } from '@/lib/ai/schemas.js';
import { kb } from '@/lib/ai/kb.js';

export const maxDuration = 60;
const GOAL = { csc: 'попросить Acceptance Letter для гранта CSC: спросить, готов ли профессор стать руководителем, и предложить прислать CV, оценки и план исследования', res: 'попроситься на стажировку или ресерч: назвать, чем студент полезен группе уже сейчас', adm: 'задать один конкретный вопрос о поступлении на программу этого профессора' };
const words = t => (t.match(/[\p{L}\p{N}'’-]+/gu) || []).length;
/* Письмо профессору: темы берём из базы, достижения из профиля, остальное остаётся в [скобках] */
export const POST = route(async req => {
  const k = await kb(), g = await gate(req, { size: 20_000, pro: true, check: b => (Object.hasOwn(GOAL, b.goal || '') && k.p.some(x => x.id === b.prof) ? null : ['bad', 400]) });
  if (g.no) return g.no;
  const p = k.p.find(x => x.id === g.b.prof), u = k.u.find(x => x.id === p.u), s = await student(g.p), note = cut(g.b.note, 600).trim();
  const data = [await buildUserContext(g.p, { s, essay: false }), wrap('профессор', `Имя: ${p.n}. Должность: ${p.t}. Кафедра: ${p.un}. Вуз: ${u?.en || p.ue || p.u}. Темы: ${p.tp.join('; ')}.${p.pp?.length ? ` Свежие статьи (название, год): ${p.pp.map(x => `${x[0]}, ${x[1]}`).join('; ')}. Ученик их ещё не читал, не пиши, что читал.` : ''}`), note ? wrap('пожелание_ученика', note) : ''].filter(Boolean).join('\n\n');
  const input = `Напиши письмо. Цель: ${GOAL[g.b.goal]}. Профессор: ${p.n}, ${p.un}, темы: ${p.tp.join('; ')}.`;
  return give(g, 'email', async () => {
    const r = await answer(g, {
      task: 'email', parts: ['email'], schema: email, model: await g.big(), max: 3500, ref: 'email', data, input,
      test(v) { const n = words(v.body.replace(/\n\s*(best|kind|sincerely|yours|warm)[\s\S]*$/i, '')); return n < 115 || n > 170 ? { say: `в теле письма ${n} слов, нужно от 120 до 160` } : null; },
    });
    /* полное имя модели не отправляем, подставляем его уже здесь */
    const out = s.full ? { ...r, body: r.body.replace(/\[your (?:full )?name\]/gi, s.full) } : r;
    return { r: out, words: words(r.body), log: ticket('email', input, JSON.stringify(out)) };
  });
});
