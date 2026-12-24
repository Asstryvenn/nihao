import { createClient } from '@supabase/supabase-js';
import { need } from './env.js';

const opt = { auth: { persistSession: false, autoRefreshToken: false } };
let adm;
/* service_role: только на сервере, в браузер не попадает */
export const admin = () => (adm ??= createClient(need('SUPABASE_URL'), need('SUPABASE_SERVICE_ROLE_KEY'), opt));
/* новый клиент на каждый вход, чтобы чужая сессия не осталась в памяти */
export const anon = () => createClient(need('SUPABASE_URL'), need('SUPABASE_ANON_KEY'), opt);

export const ok = ({ data, error }) => {
  if (error) throw new Error(error.message);
  return data;
};
export const profile = async id => ok(await admin().from('profiles').select('*').eq('id', id).maybeSingle());
export const byEmail = async email => ok(await admin().from('profiles').select('*').eq('email', email).maybeSingle());
export const patch = async (id, v) => ok(await admin().from('profiles').update({ ...v, updated_at: new Date().toISOString() }).eq('id', id));
/* когда человек принял условия. Нет колонки (SQL ещё не запускали), регистрация всё равно работает */
export const agreed = async id => { await admin().from('profiles').update({ terms_at: new Date().toISOString() }).eq('id', id); };
