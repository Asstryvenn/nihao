import { json } from '@/lib/http.js';
import { admin } from '@/lib/db.js';
import { guard, NOSQL } from '@/lib/admin.js';
import { owner, planOf } from '@/lib/plan.js';

const SIZE = 25;
export const GET = guard(async req => {
  const s = new URL(req.url).searchParams, page = Math.max(0, Math.min(1e5, parseInt(s.get('page'), 10) || 0));
  const { data, error } = await admin().rpc('admin_users', { p_q: (s.get('q') || '').slice(0, 80), p_limit: SIZE, p_offset: page * SIZE });
  if (error) return NOSQL();
  const rows = await Promise.all(data.rows.map(async p => {
    const a = p.ank && typeof p.ank === 'object' ? p.ank : {}, g = v => (['string', 'number'].includes(typeof v) ? String(v).slice(0, 20) : '');
    return { ...p, ank: undefined, goal: g(a.lv), hsk: g(a.hsk), gpa: g(a.gpa), sys: g(a.sys), root: owner({ ...p, role: 'user', email_verified: p.verified }), pro: await planOf({ ...p, email_verified: p.verified }) };
  }));
  return json({ total: data.total, size: SIZE, rows });
});
