import { admin } from './db.js';

export const DEF = {
  ai: {
    /* prompt: пожелания владельца поверх промптов из lib/ai/prompts.js. ft: своя дообученная модель, включается сразу для всего сайта */
    prompt: '', model: '', deep_model: '', ft: '', free: 30, pro: 200, deep_free: 5, deep_pro: 40, month_usd: 20,
  },
  /* подарок к Новому году: всем, кто зарегистрируется до to, первые days дней Pro */
  gift: { on: true, from: '2027-01-01', to: '2027-01-31', days: 30 },
  /* цены Pro в тенге. Пока 0, оплата закрыта */
  pay: { month: 0, year: 0 },
};
let at = 0, val = null;
export async function settings(fresh) {
  if (!fresh && val && Date.now() - at < 30_000) return val;
  const { data, error } = await admin().from('settings').select('key,value');
  if (error && val) return val;
  const s = structuredClone(DEF);
  for (const r of data || []) if (s[r.key]) Object.assign(s[r.key], r.value);
  at = Date.now();
  return (val = s);
}
export const drop = () => { at = 0; };
