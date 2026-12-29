import { admin } from '@/lib/db.js';
import { answer, today } from './brain.js';
import { topicName } from './kb.js';
import { spent } from './models.js';
import { wrap } from './prompts.js';
import { coach as schema } from './schemas.js';

/* Коуч: задания выбирает код по данным ученика, модель только ставит их по важности и говорит по-человечески */
const L = (l, en, ru, kk) => ({ en, ru, kk })[l];
export function tasks(s, l) {
  const a = [], N = t => topicName(s.k, t, l), un = u => (l === 'ru' ? u.short : u.en), f = s.favs[0], near = f?.next && f.next.days <= 60 ? f : null;
  if (s.gpa == null) a.push({ kind: 'profile', min: 2, why: 'нет среднего балла, шансы не посчитать', text: L(l, 'Add your grades, then I can estimate your chances', 'Впиши оценки, и я посчитаю шансы', 'Бағаларыңды жаз, сонда мүмкіндікті есептеймін') });
  for (const t of s.T.weak.slice(0, 2)) a.push({ kind: 'topic', arg: t.t, min: 10, why: `слабая тема, верно ${t.p}% из ${t.n}`, text: L(l, `Solve 5 problems on “${N(t.t)}”: ${t.p}% right so far`, `Реши 5 задач по теме «${N(t.t)}»: пока верно ${t.p}%`, `«${N(t.t)}» тақырыбынан 5 есеп шығар: әзірге ${t.p}% дұрыс`) });
  if (near) a.push({ kind: 'dead', arg: near.id, min: 5, why: `срок ${near.next.date}, через ${near.next.days} дн., документов ${near.docs}/9`, text: L(l, `${near.next.days} days left for ${un(near.u)}, ${near.docs}/9 documents ready`, `До дедлайна ${un(near.u)} ${near.next.days} дн., готово документов: ${near.docs} из 9`, `${un(near.u)} мерзіміне ${near.next.days} күн қалды, құжаттар: ${near.docs}/9`) });
  if (s.due) { const n = Math.min(20, s.due); a.push({ kind: 'hsk', min: 5, why: `пора повторить слов: ${s.due}`, text: L(l, `Review ${n} HSK words that are due`, `Повтори слова HSK, подошёл срок: ${n}`, `Мерзімі келген HSK сөздерін қайтала: ${n}`) }); } else if (!s.words) a.push({ kind: 'hsk', min: 5, why: 'слова HSK ещё не начаты', text: L(l, 'Learn your first 10 HSK words', 'Выучи первые 10 слов HSK', 'Алғашқы 10 HSK сөзін жатта') });
  if (s.essay && s.er.p == null) a.push({ kind: 'essay', min: 5, why: 'черновик эссе ещё не проверен', text: L(l, 'Your essay draft is not checked yet', 'Черновик эссе ещё не проверен', 'Эссе жобасы әлі тексерілмеген') });
  else if (!s.essay && (near || f)) a.push({ kind: 'essay', min: 15, why: 'эссе ещё не начато', text: L(l, 'Write the first paragraph of your Study Plan', 'Напиши первый абзац Study Plan', 'Study Plan-ның алғашқы абзацын жаз') });
  if (s.solved >= 20 && (!s.mocks.length || (s.mocks.at(-1).d && Date.now() - Date.parse(s.mocks.at(-1).d) > 14 * 864e5))) a.push({ kind: 'mock', min: 20, why: 'пробника не было больше двух недель', text: L(l, 'Take a short mock to see your real level', 'Пройди короткий пробник, чтобы увидеть уровень', 'Нақты деңгейіңді көру үшін қысқа сынақ тапсыр') });
  if (!s.favs.length) a.push({ kind: 'list', min: 5, why: 'список вузов пуст', text: L(l, 'Save three universities to your list', 'Добавь в список три вуза', 'Тізімге үш ЖОО қос') });
  if (a.filter(x => x.kind === 'topic').length === 0) a.push({ kind: 'bank', min: 10, why: 'поддержать темп', text: L(l, 'Solve 10 CSCA problems', 'Реши 10 задач CSCA', '10 CSCA есебін шығар') });
  return a.slice(0, 8).map((x, i) => ({ id: 't' + (i + 1), ...x }));
}
/* темы: слабая, средняя, сильная. Видим, когда слабая стала сильной */
export async function insights(p, s) {
  const db = admin(), { data, error } = await db.from('ai_insights').select('topic,status,strong_at').eq('user_id', p.id);
  if (error) return [];
  const was = new Map(data.map(x => [x.topic, x])), now = new Date().toISOString(), rows = s.T.all.filter(x => x.n >= 5).map(x => {
    const o = was.get(x.t), st = x.p < 60 ? 'weak' : x.p >= 80 && x.n >= 8 ? 'strong' : 'mid';
    return { user_id: p.id, topic: x.t, status: st, p: x.p, n: x.n, strong_at: st !== 'strong' ? null : o?.status && o.status !== 'strong' ? now : o?.strong_at || null, updated_at: now };
  });
  if (rows.length) await db.from('ai_insights').upsert(rows);
  return rows.filter(r => r.strong_at && Date.now() - Date.parse(r.strong_at) < 7 * 864e5).map(r => r.topic).slice(0, 3);
}
/* модель иногда отвечает не на том языке: такой текст не показываем и не храним */
export const inLang = (t, l) => { const s = String(t || '').replace(/«[^»]*»|"[^"]*"|“[^”]*”/g, ''), cyr = /[а-яё]/i.test(s), kk = /[әғқңөұүһі]/i.test(s); return !s.trim() || (l === 'en' ? !cyr : l === 'kk' ? kk : cyr && !kk); };
const fits = (p, l) => inLang(p?.headline, l) && (p?.steps || []).every(x => inLang(x.text, l));
export async function plan(g, s, { after, ai }) {
  const db = admin(), d = today(), { data: old, error } = await db.from('ai_daily').select('lang,plan,n').eq('user_id', g.p.id).eq('day', d).maybeSingle();
  if (old && old.lang === g.lang && fits(old.plan, g.lang) && (!after || old.n >= 4)) return old.plan;
  const l = tasks(s, g.lang), byId = id => l.find(x => x.id === id), out = x => ({ kind: x.kind, arg: x.arg || '', min: x.min, text: x.text });
  let r = { ai: 0, headline: '', steps: l.slice(0, 3).map(out) };
  /* коуч работает, пока потрачено меньше 70% бюджета: остальное бережём для вопросов людей. Без таблицы нечем запомнить план, значит и модель не зовём */
  if (ai && !error && (old?.n || 0) < 4 && ((await spent()) ?? 1e9) < g.s.ai.month_usd * 0.7) try {
    const v = await answer(g, { task: 'coach', parts: ['coach'], schema, max: 400, data: wrap('ученик', `Имя: ${s.name || 'не указано'}. Дней подряд: ${s.streak}. Сегодня решено задач: ${s.T.today}.${after ? ' Только что закончил пробник или тест.' : ''}`), input: wrap('задания', l.map(x => `${x.id}: ${x.text} (${x.min} мин; ${x.why})`).join('\n')) });
    const st = v.steps.filter((x, i, a) => byId(x.id) && a.findIndex(y => y.id === x.id) === i).map(x => ({ ...out(byId(x.id)), text: x.text && inLang(x.text, g.lang) ? x.text : byId(x.id).text }));
    if (st.length) r = { ai: 1, headline: inLang(v.headline, g.lang) ? v.headline : '', steps: st };
  } catch (e) { console.error('coach:', e.message); }
  if (!error) await db.from('ai_daily').upsert({ user_id: g.p.id, day: d, lang: g.lang, plan: r, n: (old?.n || 0) + 1 });
  return r;
}
