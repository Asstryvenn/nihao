import { admin } from './db.js';
/* дневные нормы бесплатного тарифа */
export const LIMITS = { bank: 15, hsk: 30 };
export const keyOf = (id, k) => `use:${k}:${id}:${new Date().toISOString().slice(0, 10)}`;
export async function used(id) {
  const ks = Object.keys(LIMITS), { data } = await admin().from('hits').select('k,n').in('k', ks.map(k => keyOf(id, k)));
  return Object.fromEntries(ks.map(k => [k, data?.find(x => x.k === keyOf(id, k))?.n || 0]));
}
