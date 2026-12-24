import { route, fail } from './http.js';
import { me, sudo } from './session.js';
import { owner } from './plan.js';
import { admin } from './db.js';

/* Вся админка проходит здесь: роль проверяем на каждом запросе. strict: нужен ещё свежий код из письма */
export const guard = (fn, strict) => route(async (req, ctx) => {
  const p = await me();
  if (!p || !owner(p)) return fail('Нет доступа', 403);
  if (strict && !(await sudo(p.id))) return fail('Подтверди кодом из письма', 403, { code: 'sudo' });
  return fn(req, { ...ctx, me: p });
});
export const log = async (p, action, target = '', info = {}) => {
  const { error } = await admin().from('admin_log').insert({ admin_id: p.id, action, target: String(target).slice(0, 200), info });
  if (error) console.error('admin_log:', error.message);
};
/* таблиц ещё нет: говорим об этом прямо */
export const NOSQL = () => fail('Сначала запусти новый SQL в Supabase', 503, { code: 'sql' });
