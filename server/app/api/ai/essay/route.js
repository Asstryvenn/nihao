import { route } from '@/lib/http.js';
import { gate, cut, wrap, answer, give, ticket, student } from '@/lib/ai/brain.js';
import { essay, CRIT } from '@/lib/ai/schemas.js';

export const maxDuration = 60;
const words = t => (t.match(/[\p{L}\p{N}]+/gu) || []).length, MIN = { bach: 200, lang: 500, mast: 800, phd: 800 };
/* цитата обязана быть в тексте буква в букву. Разные кавычки и пробелы прощаем, но отдаём кусок самого эссе */
const find = (t, q) => {
  if (t.includes(q)) return q;
  const w = q.replace(/^[\s"'«»“”.…]+|[\s"'«»“”.…]+$/g, '').split(/\s+/).filter(Boolean).map(x => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/["'«»“”’`]/g, '["\'«»“”’`]'));
  if (w.length < 2) return '';
  try { return t.match(new RegExp(w.join('\\s+'), 'u'))?.[0] || ''; } catch { return ''; }
};
/* Проверка эссе глазами приёмной комиссии */
export const POST = route(async req => {
  const g = await gate(req, { size: 60_000, pro: true, check: b => { const t = cut(b.text, 20_000); return t.length > 14_000 ? ['prompt_too_large', 413] : words(t) < 40 ? ['short', 400] : null; } });
  if (g.no) return g.no;
  const text = cut(g.b.text, 14_000).trim(), s = await student(g.p), u = s.k.u.find(x => x.id === g.b.uni), n = words(text);
  const data = wrap('требования', [
    u ? `Вуз: ${u.en}, ${u.cityEn}. Программы: ${u.progs.slice(0, 8).map(p => `${p.name} (${p.lang})`).join('; ')}. Гранты: ${u.grants.map(x => x.slice(0, 2).join(': ')).join('; ')}. Кому подходит: ${u.fit}` : 'Вуз не выбран: связь с конкретным вузом оцени по тексту.',
    `Направление: ${s.k.fields[cut(g.b.dir, 10)] || s.dir || 'не указано'}. Уровень: ${s.lv}.`,
    `Объём: ${n} слов. По документу CSC на 2026/2027 для этого уровня нужно не меньше ${MIN[s.lv]}.`,
  ].join('\n'));
  return give(g, 'essay', async () => {
    const v = await answer(g, {
      task: 'essay', parts: ['essay'], schema: essay, model: await g.big(), max: 7000, ref: 'essay', data, input: wrap('эссе', text),
      test(v) {
        const ok = v.issues.map(x => ({ ...x, quote: find(text, x.quote) })).filter((x, i, a) => x.quote && x.rewrite && a.findIndex(y => y.quote === x.quote) === i);
        return { v: { ...v, issues: ok }, say: v.issues.length > 1 && ok.length < v.issues.length / 2 ? 'quote должна дословно совпадать с куском эссе, скопируй её точно' : '' };
      },
    });
    /* общий балл считаем сами из пяти критериев: одно и то же эссе не прыгает */
    const total = Math.round(Object.entries(CRIT).reduce((a, [k, w]) => a + v.criteria[k].score * w, 0) / 100), r = { total, words: n, need: MIN[s.lv], uni: u?.id || '', ...v };
    return { r, log: ticket('essay', text, JSON.stringify(r)) };
  });
});
