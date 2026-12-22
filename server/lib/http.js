export const json = (o, status = 200) => Response.json(o, { status, headers: { 'cache-control': 'no-store' } });
export const fail = (error, status = 400, more = {}) => json({ error, ...more }, status);

/* Запросы, которые что-то меняют, принимаем только со своего сайта */
const sameOrigin = req => {
  const o = req.headers.get('origin');
  return !o || new URL(o).host === (req.headers.get('x-forwarded-host') || req.headers.get('host'));
};
export const route = fn => async (req, ctx) => {
  if (req.method !== 'GET' && !sameOrigin(req)) return fail('Чужой сайт', 403);
  try { return await fn(req, ctx); } catch (e) {
    console.error(e);
    return fail('На сервере ошибка. Попробуй ещё раз', 500);
  }
};
export const body = async (req, max = 400_000) => {
  const t = await req.text();
  if (t.length > max) return {};
  try { const o = JSON.parse(t); return o && typeof o === 'object' ? o : {}; } catch { return {}; }
};
export const mail = v => { const e = String(v || '').trim().toLowerCase(); return e.length < 255 && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) ? e : ''; };
export const strong = p => typeof p === 'string' && p.length >= 8 && p.length <= 72;
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
