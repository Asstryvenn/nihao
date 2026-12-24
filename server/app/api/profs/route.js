import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { route, json, fail } from '@/lib/http.js';
import { me } from '@/lib/session.js';
import { planOf } from '@/lib/plan.js';

const f = join(process.cwd(), 'profs.json');
let all;
/* полный список профессоров только для Pro, в public/ лежит короткий */
export const GET = route(async () => {
  const p = await me();
  if (!p) return fail('Нужен вход', 401);
  if (!(await planOf(p)).pro) return fail('Полная база в Pro', 403, { code: 'pro' });
  all ??= existsSync(f) ? JSON.parse(readFileSync(f, 'utf8')) : [];
  return json({ list: all });
});
