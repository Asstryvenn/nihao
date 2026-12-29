import { route } from '@/lib/http.js';
import { gate, cut, system, wrap, flow, stream, answer, give, ticket } from '@/lib/ai/brain.js';
import { kb, topicOf } from '@/lib/ai/kb.js';
import { hsk, talk, trLine } from '@/lib/ai/schemas.js';
import { refs } from '@/lib/ai/train.js';
import { line } from '@/lib/ai/context.js';

export const maxDuration = 60;
const MODE = { csca: 1, hsk: 1, voice: 1, talk: 1, ask: 1, line: 1 }, STEP = ['hint', 'trap', 'full', 'why'];
const words = new Map(); // разбор слова одинаков для всех, второй раз модель не зовём
/* Тьютор: задачи CSCA по-сократовски, слова HSK по иероглифам, живой урок голосом, разговор на китайском */
export const POST = route(async req => {
  const g = await gate(req, {
    size: 60_000,
    check(b, pl) {
      if (!Object.hasOwn(MODE, b.mode)) return ['bad', 400];
      if (b.mode === 'csca' && (!STEP.includes(b.step) || !cut(b.q?.q, 3000) || b.step === 'why' && !cut(b.q?.said, 300))) return ['bad', 400];
      if (b.mode === 'hsk' && !/^[\u3400-\u9fff]{1,6}$/.test(b.w || '')) return ['bad', 400];
      if (b.mode === 'line' && !/[\u4e00-\u9fff]/.test(cut(b.zh, 200))) return ['bad', 400];
      if (['voice', 'ask'].includes(b.mode) && !cut(b.q, 1500).trim()) return ['bad', 400];
      if (b.mode === 'talk' && !Array.isArray(b.turns)) return ['bad', 400];
      if (b.mode === 'voice' && !pl.pro) return ['pro', 403];
    },
  });
  if (g.no) return g.no;
  const { b } = g;

  if (b.mode === 'csca') {
    const k = await kb(), q = b.q, own = k.q.find(x => x.id === q.id), t = topicOf(k, cut(q.t, 120)), h = k.th[t], opts = (Array.isArray(q.o) ? q.o : []).slice(0, 6).map(x => cut(x, 300)), text = cut(q.q, 3000), said = cut(q.said, 300);
    const base = [`Тема: ${t || 'не указана'}`, `Условие: ${text}`, opts.length ? `Варианты: ${opts.join(' | ')}` : '', said ? `Ученик выбрал: ${said}` : 'Ученик ещё не ответил.', h ? `Формулы темы: ${h.formulas.map(f => f[0]).join('; ')}` : ''];
    /* в подсказке решения нет даже в запросе: модели нечего выдать раньше времени */
    if (b.step !== 'hint') base.push(`Ловушки: ${[own?.trap || cut(q.trap, 500), ...(h?.traps || []).slice(0, 3)].filter(Boolean).join(' ')}`);
    if (b.step === 'full' || b.step === 'why') base.push(`Верный ответ: ${own?.o[0] || cut(q.a, 300)}`, `Решение: ${(own?.w || (Array.isArray(q.w) ? q.w : []).map(x => cut(x, 500))).slice(0, 6).filter(Boolean).join(' ')}`, own?.fast || q.fast ? `Быстрый путь: ${own?.fast || cut(q.fast, 600)}` : '');
    const big = b.step === 'full' && b.deep === true ? await g.big() : g.fast, ask = `Задача: ${text}${opts.length ? `\nВарианты: ${opts.join(' | ')}` : ''}\nПросьба: ${{ hint: 'дай подсказку', trap: 'покажи ловушку', full: 'покажи полное решение', why: `я выбрал «${said}». Объясни, почему это неверно` }[b.step]}`;
    const messages = [{ role: 'system', content: system(g.s, ['tutor', b.step], { lang: g.lang, refs: await refs('tutor'), data: wrap('задача', base.filter(Boolean).join('\n')) }) }, { role: 'user', content: ask }];
    return stream(g, async function* (signal) {
      if (g.slow) yield { fast: 1 };
      const r = yield* flow(g, { task: 'tutor', model: big, messages, max: { hint: 220, trap: 400, full: 1500, why: 600 }[b.step] * (big === g.fast ? 1 : 3), signal });
      const log = ticket('tutor', ask, r.text.trim()); if (log) yield { log: log.k, i: ask };
      yield { end: r.end || 'stop' };
    });
  }
  if (b.mode === 'hsk') {
    const key = g.lang + b.w; if (words.has(key)) { await g.undo(); return give({ ...g, left: g.left + 1 }, 'tutor', async () => ({ r: words.get(key) })); }
    return give(g, 'tutor', async () => {
      const r = await answer(g, { task: 'tutor', parts: ['hsk'], schema: hsk, max: 1300, input: wrap('слово', `${b.w}, ${line(b.p, 60)}, ${line(b.m, 160)}`), test: v => (v.chars.map(x => x.c).join('') !== b.w ? { say: `в chars должны быть ровно иероглифы слова ${b.w} по порядку`, v: { ...v, chars: v.chars.filter(x => b.w.includes(x.c)) } } : null) });
      if (words.size > 3000) words.clear(); words.set(key, r); return { r };
    });
  }
  if (b.mode === 'line') return give(g, 'tutor', async () => ({ tr: (await answer(g, { task: 'talk', parts: ['line'], schema: trLine, max: 300, input: wrap('фраза', line(b.zh, 200)) })).tr }));
  if (b.mode === 'talk') {
    const t = b.turns.slice(-12).map(m => `${m?.me ? 'Ученик' : 'Друг'}: ${line(m?.t, 500)}`).join('\n');
    return give(g, 'tutor', async () => ({ r: await answer(g, { task: 'talk', parts: ['talk'], schema: talk, max: 500, input: wrap('разговор', t) }) }));
  }
  /* живой урок и короткий вопрос: ответ простым текстом */
  const voice = b.mode === 'voice', data = voice ? [wrap('урок', line(b.lesson, 200)), wrap('слайд', line(b.slide, 3000)), b.open ? 'Ученик ещё не ответил на задание слайда: ответ не называй.' : '', g.p.name ? `Имя ученика: ${line(g.p.name, 40).split(' ')[0]}.` : ''].filter(Boolean).join('\n') : wrap('разговор', (Array.isArray(b.turns) ? b.turns : []).slice(-10).map(m => `${m?.me ? 'Ученик' : 'Feiluna AI'}: ${line(m?.t, 800)}`).join('\n'));
  return stream(g, async function* (signal) {
    const r = yield* flow(g, { task: voice ? 'voice' : 'ask', model: g.fast, messages: [{ role: 'system', content: system(g.s, [voice ? 'voice' : 'ask'], { lang: g.lang, data }) }, { role: 'user', content: cut(b.q, 1500) }], max: voice ? 260 : 500, signal });
    yield { end: r.end || 'stop' };
  });
});
