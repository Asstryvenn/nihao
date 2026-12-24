import { json } from '@/lib/http.js';
import { admin } from '@/lib/db.js';
import { guard, NOSQL } from '@/lib/admin.js';

export const GET = guard(async () => {
  const { data, error } = await admin().rpc('admin_stats');
  return error ? NOSQL() : json(data);
});
