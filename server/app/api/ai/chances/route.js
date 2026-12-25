import { route } from '@/lib/http.js';
import { gate, cut, wrap, answer, give, ticket, student, buildUserContext } from '@/lib/ai/brain.js';
import { chances, about } from '@/lib/ai/schemas.js';
import { nextRound } from '@/lib/ai/kb.js';
import { kindOf, line } from '@/lib/ai/context.js';

export const maxDuration = 60;
const N = { d: 'Dream', t: 'Target', s: 'Safety' }, pc = v => { const n = Math.round(+v); return n >= 1 && n <= 99 ? n : null; };
/* Разбор шансов. Проценты считает формула сайта, модель объясняет их и собирает план */
export const POST = route(async req => {
  const g = await gate(req, { size: 60_000, pro: true, check: b => (b.mode === 'about' ? (cut(b.text, 3000).trim().length < 40 ? ['short', 400] : null) : b.mode === 'uni' && pc(b.ch) ? null : ['bad', 400]) });
  if (g.no) return g.no;
  const { b, p } = g;
  if (b.mode === 'about') return give(g, 'chances', async () => { const text = cut(b.text, 3000).trim(), r = await answer(g, { task: 'chances', parts: ['about'], schema: about, max: 800, input: wrap('о_себе', text) }); return { r, log: ticket('chances', text, JSON.stringify(r)) }; });

  const s = await student(p, { est: b.est }), u = s.k.u.find(x => x.id === b.uni);
  if (!u) { await g.undo(); return Response.json({ error: 'bad', code: 'bad' }, { status: 400 }); }
  const ch = pc(b.ch), est = b.est && typeof b.est === 'object' ? b.est : {}, mine = new Set(u.progs.map(x => x.field));
  const f = (Array.isArray(b.f) ? b.f : []).slice(0, 12).map(x => [line(x?.[0], 80), Math.max(-60, Math.min(60, Math.round(+x?.[1] || 0)))]).filter(x => x[0] && x[1]);
  const sims = (Array.isArray(b.sims) ? b.sims : []).slice(0, 8).map(x => [line(x?.s, 80), pc(x?.ch)]).filter(x => x[0] && x[1]);
  const cand = s.k.u.filter(x => x.id !== u.id && x.grants.length && nextRound(x) && pc(est[x.id]) >= Math.min(90, Math.max(ch + 5, 40)) && x.progs.some(y => mine.has(y.field))).sort((x, y) => (parseInt(x.qs) || 2e3) - (parseInt(y.qs) || 2e3)).slice(0, 6);
  const r = nextRound(u), q = `${u.en}: ${ch}%, ${N[kindOf(ch)]}`;
  const data = [await buildUserContext(p, { s, essay: false }), wrap('расчёт', [
    `Вуз: ${u.en} [${u.id}]. Шанс по формуле Feiluna: ${ch}%, это ${N[kindOf(ch)]}. Границы: Dream ниже 40, Target 40–74, Safety от 75.`,
    `Вклад пунктов: ${f.map(x => `${x[0]} ${x[1] > 0 ? '+' : ''}${x[1]}`).join('; ') || 'нет'}.`,
    `Что будет, если: ${sims.map(x => `${x[0]}: ${x[1]}% (${N[kindOf(x[1])]})`).join('; ') || 'пересчётов нет'}.`,
    `Условия: ${u.hsk}. Гранты: ${u.grants.map(x => x.slice(0, 2).join(': ')).join('; ')}. ${r ? `Ближайший срок ${r.date}, через ${r.days} дн.` : 'Сроки этого набора прошли.'} Плюсы: ${u.plus.join(', ')}. Минусы: ${u.minus.join(', ')}.`,
    `Кандидаты на замену: ${cand.map(x => `[${x.id}] ${x.en}, шанс ${pc(est[x.id])}%, гранты: ${x.grants.map(y => y[0]).join(', ')}`).join('; ') || 'нет, верни пустой список'}.`,
  ].join('\n'))].join('\n\n');
  const okPc = new Set([ch, 40, 74, 75, 100, ...f.map(x => Math.abs(x[1])), ...sims.map(x => x[1]), ...sims.map(x => Math.abs(x[1] - ch)), ...cand.map(x => pc(est[x.id])), ...s.favs.map(x => x.ch), ...s.T.weak.map(x => x.p), ...s.mocks.map(x => x.p), s.solved ? Math.round(s.right / s.solved * 100) : 0]);
  const lie = t => (String(t).match(/\d+(?:[.,]\d+)?(?=\s*%)/g) || []).some(x => !okPc.has(Math.round(+x.replace(',', '.'))));
  return give(g, 'chances', async () => {
    const v = await answer(g, {
      task: 'chances', parts: ['chances'], schema: chances, model: await g.big(), max: 4000, ref: 'chances', data, input: `Разбери мои шансы: ${q}`,
      /* процент, которого нет в расчёте, до человека не дойдёт */
      test(v) {
        const bad = [v.verdict, ...v.up, ...v.down, ...v.plan.flatMap(x => [x.step, x.effect]), ...v.alternatives.map(x => x.why)].some(lie);
        return { say: bad ? 'убери проценты, которых нет в расчёте' : '', v: { ...v, verdict: lie(v.verdict) ? '' : v.verdict, up: v.up.filter(x => !lie(x)), down: v.down.filter(x => !lie(x)), plan: v.plan.filter(x => !lie(x.step)).map(x => ({ ...x, effect: lie(x.effect) ? '' : x.effect })), alternatives: v.alternatives.filter(x => cand.some(y => y.id === x.id) && !lie(x.why)) } };
      },
    });
    return { r: { ch, ...v }, log: ticket('chances', `Разбери мои шансы: ${q}`, JSON.stringify({ ch, ...v })) };
  });
});
