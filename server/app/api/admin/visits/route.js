import { json } from '@/lib/http.js';
import { admin } from '@/lib/db.js';
import { guard, NOSQL } from '@/lib/admin.js';

export const GET = guard(async req => {
  const n = Math.min(90, Math.max(1, Math.trunc(+new URL(req.url).searchParams.get('days')) || 7));
  const { data, error } = await admin().rpc('admin_visits', { p_days: n });
  if (error) console.error('admin_visits:', error.message);
  return error ? NOSQL() : json({ ...data, path: await path(n) });
});
/* путь нового человека: четыре отметки, каждая приходит один раз с браузера (site/js/schet.js), в l лежит, откуда он пришёл впервые */
const STEP = ['fl:new', 'fl:act', 'fl:reg', 'fl:back'], from = s => (s === 'instagram' ? 1 : /(^|\.)google\./.test(s + '.') ? 2 : 3);
const path = async n => {
  const d = new Date(Date.now() + 5 * 36e5); d.setUTCHours(0, 0, 0, 0);
  const at = new Date(d - (n - 1) * 864e5 - 5 * 36e5).toISOString(), out = STEP.map(() => [0, 0, 0, 0]);
  for (let i = 0; i < 20; i++) {
    const { data, error } = await admin().from('visits').select('a,l').eq('k', 'tap').in('a', STEP).gte('at', at).order('id').range(i * 1000, i * 1000 + 999);
    if (error) { console.error('path:', error.message); return null; }
    for (const x of data) { const r = out[STEP.indexOf(x.a)]; r[0]++; r[from(x.l)]++; }
    if (data.length < 1000) break;
  }
  return out;
};
