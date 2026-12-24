export const json = (o, status = 200) => Response.json(o, { status, headers: { 'cache-control': 'no-store' } });
export const fail = (error, status = 400, more = {}) => json({ error, ...more }, status);

/* Запросы, которые что-то меняют, принимаем только со своего сайта.
   Браузер всегда ставит Origin на POST, PUT, PATCH и DELETE. Без него пускаем лишь то, что пришло не из браузера */
const sameOrigin = req => {
  const o = req.headers.get('origin');
  if (!o) return !['cross-site', 'same-site'].includes(req.headers.get('sec-fetch-site'));
  try { return new URL(o).host === (req.headers.get('x-forwarded-host') || req.headers.get('host')); } catch { return false; }
};
export const route = fn => async (req, ctx) => {
  if (req.method !== 'GET' && !sameOrigin(req)) return fail('Чужой сайт', 403);
  try { return await fn(req, ctx); } catch (e) {
    /* подробности только в журнал сервера */
    console.error(e);
    return fail('На сервере ошибка. Попробуй ещё раз', 500);
  }
};
/* читаем по кускам и бросаем, как только стало больше нормы */
export const raw = async (req, max) => {
  if (+(req.headers.get('content-length') || 0) > max) return null;
  if (!req.body) return '';
  const a = []; let n = 0;
  for await (const c of req.body) { n += c.length; if (n > max) return null; a.push(c); }
  return Buffer.concat(a).toString('utf8');
};
export const body = async (req, max = 400_000) => {
  const t = await raw(req, max);
  if (!t) return {};
  try { const o = JSON.parse(t); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch { return {}; }
};
export const mail = v => { const e = String(v || '').trim().toLowerCase(); return e.length < 255 && /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']{2,}$/.test(e) ? e : ''; };
export const strong = p => typeof p === 'string' && p.length >= 8 && p.length <= 72;
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const uuid = v => (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v || '') ? v : '');
/* картинка: только JPEG, проверяем первые байты, а не название */
export const jpeg = (v, max) => {
  if (typeof v !== 'string' || v.length > max || !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(v)) return null;
  const b = Buffer.from(v.slice(23), 'base64');
  return b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff && b.at(-2) === 0xff && b.at(-1) === 0xd9 ? v : null;
};
