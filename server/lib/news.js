/* Новые уроки. Рассылка уходит на следующее утро после даты. Добавил уроки на сайт, добавь строку сюда */
export const NEWS = [];
const back = (day, n) => new Date(Date.parse(day + 'T00:00:00Z') - n * 864e5).toISOString().slice(0, 10);
export const news = today => NEWS.filter(x => x.date === back(today, 1)).map(x => x.text);
/* серия под угрозой: вчера занимался, сегодня ещё нет */
export const streak = (days, today) => {
  const s = new Set(Array.isArray(days) ? days : []);
  if (s.has(today) || !s.has(back(today, 1))) return 0;
  let n = 0; while (s.has(back(today, n + 1))) n++;
  return n;
};
