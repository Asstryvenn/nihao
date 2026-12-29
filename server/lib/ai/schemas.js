import { z } from 'zod';

/* Формы ответов. Одна схема и для OpenAI (Structured Outputs), и для проверки на сервере */
const T = (n, d) => z.string().transform(v => v.trim().slice(0, n)).describe(d || `до ${n} знаков`);
const L = (x, n, d) => z.array(x).transform(a => a.slice(0, n)).describe(`${d || ''} не больше ${n}`.trim());
const N = (a, b) => z.number().transform(v => Math.max(a, Math.min(b, Math.round(v)))).describe(`целое от ${a} до ${b}`);
const strip = o => { if (Array.isArray(o)) return o.map(strip); if (!o || typeof o !== 'object') return o; const { $schema, ...r } = o; const j = Object.fromEntries(Object.entries(r).map(([k, v]) => [k, strip(v)])); return j.type === 'object' ? { ...j, required: Object.keys(j.properties || {}), additionalProperties: false } : j; }; // строгий режим OpenAI: без additionalProperties: false запрос отклоняют с кодом 400
const S = (name, shape) => ({ name, zod: z.object(shape), json: strip(z.toJSONSchema(z.object(shape), { io: 'input' })) });

const crit = z.object({ score: N(0, 100), note: T(220, 'одно предложение, за что такая оценка') });
export const CRIT = { structure: 15, motivation: 25, specifics: 25, language: 15, fit: 20 };
export const essay = S('essay_review', {
  verdict: T(300, 'главный вывод, 1–2 предложения'),
  criteria: z.object({ structure: crit.describe('Структура'), motivation: crit.describe('Мотивация и связь с вузом'), specifics: crit.describe('Конкретика и достижения'), language: crit.describe('Язык и стиль'), fit: crit.describe('Соответствие требованиям CSC или гранта') }),
  issues: L(z.object({ quote: T(400, 'точная цитата из текста'), kind: z.enum(['water', 'cliche', 'grammar', 'logic', 'fact']), why: T(260), rewrite: T(700) }), 8),
  plan: L(T(260), 5, 'от 3 шагов,'),
});
export const chances = S('chance_review', {
  verdict: T(300, 'честный вывод, 1–2 предложения'),
  up: L(T(140), 4), down: L(T(140), 4),
  plan: L(z.object({ step: T(220), effect: T(120, 'пересчёт из данных или пустая строка') }), 4),
  alternatives: L(z.object({ id: z.string(), why: T(200) }), 3),
});
export const about = S('portfolio_review', { good: L(T(200), 3), gap: L(T(200), 3), next: L(T(200), 3) });
export const email = S('professor_email', { subject: T(140), body: T(1800, 'письмо целиком, 120–160 слов, абзацы через пустую строку'), tips: L(T(180), 3) });
export const match = S('professor_match', { ok: z.boolean().describe('false, если это не тема учёбы, проекта или исследования'), field: z.enum(['it', 'eng', 'med', 'eco', 'phys', 'chem', 'math', 'env', 'soc', 'any']), terms: L(T(60, 'английский термин из 1–4 слов'), 8, 'от 4 терминов, самый точный первым,') });
export const hsk = S('hsk_word', {
  chars: L(z.object({ c: T(2, 'один иероглиф'), pinyin: T(12), tone: N(1, 5), meaning: T(80), radical: T(4), radical_meaning: T(60), parts: T(120, 'из чего собран'), hook: T(180, 'подсказка для памяти') }), 6),
  example: z.object({ zh: T(80), pinyin: T(160), tr: T(160) }),
  mistake: T(260, 'частая ошибка и как правильно'),
});
export const trLine = S('subtitle_line', { tr: T(500, 'перевод фразы на язык ученика') });
export const talk = S('chinese_friend', { zh: T(200, 'ответ иероглифами'), pinyin: T(400), tr: T(400, 'перевод на язык ученика'), fix: T(200) });
export const coach = S('daily_plan', { headline: T(90), steps: L(z.object({ id: z.string(), text: T(200) }), 3) });
export const scrub = S('personal_data', { items: L(T(120), 40) });
