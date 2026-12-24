import { admin } from './db.js';

export const DEF = {
  ai: {
    prompt: 'Ты Feiluna AI, наставник для тех, кто поступает в вузы Китая из СНГ. Помогаешь с выбором вуза, грантами, CSCA, HSK, эссе и письмами. Говоришь просто, на «ты», без эмодзи.',
    model: '', free: 10, pro: 200, month_usd: 20,
  },
  /* подарок к Новому году: всем, кто зарегистрируется до to, первые days дней Pro */
  gift: { on: true, from: '2027-01-01', to: '2027-01-31', days: 30 },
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
