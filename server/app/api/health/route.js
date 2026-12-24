import { admin } from '@/lib/db.js';
export const dynamic = 'force-dynamic';
/* Для проверки после запуска: видит ли сервер базу. Без подробностей, ответ базы помним минуту */
let at = 0, db = false;
export const GET = async () => {
  if (Date.now() - at > 60_000) {
    at = Date.now();
    try { db = !(await admin().from('profiles').select('id').limit(1)).error; } catch { db = false; }
  }
  return Response.json({ ok: true, db, google: !!process.env.GOOGLE_CLIENT_ID, mail: !!process.env.RESEND_API_KEY }, { headers: { 'cache-control': 'no-store' } });
};
