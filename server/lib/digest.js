import { SITE } from './env.js';
import { esc } from './http.js';

export const MARKS = [30, 14, 7, 3, 1];
const MON = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const days = n => { const a = n % 100, b = n % 10; return a > 10 && a < 20 ? 'дней' : b === 1 ? 'день' : b > 1 && b < 5 ? 'дня' : 'дней'; };
export const word = days;
const left = n => (n === 0 ? 'сегодня' : n === 1 ? 'остался 1 день' : `${n % 10 === 1 && n % 100 !== 11 ? 'остался' : 'осталось'} ${n} ${days(n)}`);

/* rows: сохранённые вузы, today: ГГГГ-ММ-ДД. Берём всё, что закроется за 60 дней */
export function digest(rows, today, plan = '', notes = []) {
  const t0 = Date.parse(today + 'T00:00:00Z');
  const items = rows.filter(r => r.deadline).map(r => {
    const n = Math.round((Date.parse(r.deadline + 'T00:00:00Z') - t0) / 864e5), [, m, d] = r.deadline.split('-');
    return { name: r.name, category: r.category || '', missing: r.missing || [], days: n, hot: MARKS.includes(n), left: left(n), date: `до ${+d} ${MON[m - 1]}`, url: `${SITE()}/#vuz-${encodeURIComponent(r.uni_id)}` };
  }).filter(x => x.days >= 0 && x.days <= 60).sort((a, b) => a.days - b.days);
  if (!items.length && !plan && !notes.length) return null;
  const line = x => `${x.name}: ${x.left}, ${[x.category, x.date].filter(Boolean).join(', ')}${x.missing.length ? `. Не хватает: ${x.missing.join(', ')}` : ''}`;
  return {
    items, plan, notes,
    text: [...items.map(x => line(x) + '\n' + x.url), plan && `Сегодня: ${plan}`, ...notes].filter(Boolean).join('\n\n'),
    tg: [items.length && '<b>Ближайшие дедлайны</b>', ...items.slice(0, 15).map(x => `${x.hot || x.days === 0 ? `<b>${esc(x.left.toUpperCase())}</b>` : esc(x.left)}: <a href="${esc(x.url)}">${esc(x.name)}</a>\n${esc([x.category, x.date].filter(Boolean).join(', '))}${x.missing.length ? `\nНе хватает: ${esc(x.missing.join(', '))}` : ''}`), plan && `<b>Сегодня:</b> ${esc(plan)}`, ...notes.map(esc)].filter(Boolean).join('\n\n'),
  };
}
