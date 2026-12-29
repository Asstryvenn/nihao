import { json } from '@/lib/http.js';
import { admin } from '@/lib/db.js';
import { guard, NOSQL } from '@/lib/admin.js';

export const GET = guard(async req => {
  const n = Math.min(90, Math.max(1, Math.trunc(+new URL(req.url).searchParams.get('days')) || 7));
  const { data, error } = await admin().rpc('admin_visits', { p_days: n });
  if (error) console.error('admin_visits:', error.message);
  return error ? NOSQL() : json(data);
});
