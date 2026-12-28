/* Заменители Supabase, Resend и Telegram для проверки без ключей */
import { createServer } from 'node:http';
import { randomUUID, createHash, createHmac } from 'node:crypto';
export const T = { users: [], profiles: [], otp_codes: [], telegram_links: [], saved_unis: [], notification_log: [], feedback: [], ai_usage: [], hits: [], activity: [], settings: [], content: [], billing_events: [], pay_orders: [], admin_log: [], ai_memory: [], ai_insights: [], ai_daily: [], ai_training_logs: [] };
/* AI.say: свой ответ для схемы. Вопрос вида «ЗОВИ имя {json}» заставляет заменитель вызвать инструмент */
export const AI = { reqs: [], status: 200, say: {}, kill: '' }, PL = { reqs: [], pays: {}, mode: '', key: 'test_secret_key', n: 1000 };
/* подпись Freedom Pay, своя копия по документации: сервер проверяем не его же кодом */
export const fpSig = (script, o) => createHash('md5').update([script, ...Object.keys(o).filter(k => k !== 'pg_sig').sort().map(k => o[k]), PL.key].join(';')).digest('hex');
const pay = (script, b, rs) => {
  const say = o => { rs.writeHead(200, { 'content-type': 'application/xml' }); rs.end(`<?xml version="1.0" encoding="utf-8"?>\n<response>${Object.entries(o).map(([k, v]) => `<${k}>${v}</${k}>`).join('\n')}</response>`); };
  const no = c => say({ pg_status: 'error', pg_error_code: c, pg_error_description: 'нет' }), yes = o => { const x = { pg_status: 'ok', ...o, pg_salt: 'abc' }; say({ ...x, pg_sig: PL.mode === 'badsig' ? 'f'.repeat(32) : fpSig(script, x) }); };
  PL.reqs.push({ script, b });
  if (fpSig(script, b) !== b.pg_sig) return no(1100);
  if (script === 'init_payment') return PL.mode === 'down' ? no(94031) : yes({ pg_payment_id: ++PL.n, pg_redirect_url: 'https://customer.freedompay.kz/pay.html?customer=c1', pg_redirect_url_type: 'need data' });
  if (script === 'get_status3.php') { const x = PL.pays[b.pg_order_id]; return x ? yes(x) : no(11068); }
  if (PL.mode === 'decline') return no(3052);
  const id = ++PL.n; PL.pays[b.pg_order_id] = { pg_payment_id: id, pg_payment_status: 'success', pg_captured: 1, pg_amount: b.pg_amount, pg_currency: 'KZT' };
  /* деньги списались, а ответ потерялся */
  if (PL.mode === 'lost') { rs.writeHead(502); return rs.end('x'); }
  yes({ pg_payment_id: id, pg_amount: b.pg_amount, pg_currency: 'KZT', pg_recurring_profile: b.pg_recurring_profile });
};
/* Polar: подписки, товары и страница оплаты. Отвечает так, как описано в его справке */
export const PO = { reqs: [], subs: {}, down: 0, token: 'polar_oat_test', secret: 'whsec_' + Buffer.from('test-polar-secret').toString('base64') };
export const poSig = (id, ts, t, key = Buffer.from('test-polar-secret')) => 'v1,' + createHmac('sha256', key).update(`${id}.${ts}.${t}`).digest('base64');
const polar = (req, p, b, out) => {
  const m = req.method, k = p.slice(4), x = /^subscriptions\/(.+)$/.exec(k), s = x && PO.subs[x[1]];
  PO.reqs.push({ m, k, b });
  if (PO.down) return out({ error: 'x' }, 500);
  if (req.headers.authorization !== 'Bearer ' + PO.token || req.headers['polar-version'] !== '2026-10') return out({ error: 'Unauthorized' }, 401);
  if (k === 'products/pm' || k === 'products/py') return out({ id: k.slice(9), is_archived: false, recurring_interval: k.endsWith('m') ? 'month' : 'year', recurring_interval_count: 1, prices: [{ amount_type: 'fixed', price_currency: 'usd', price_amount: k.endsWith('m') ? 1000 : 8000, is_archived: false }] });
  if (k === 'checkouts/') return out({ id: randomUUID(), url: 'https://polar.sh/checkout/c1' }, 201);
  if (k === 'customer-sessions/') return out({ customer_portal_url: 'https://polar.sh/portal/c1' }, 201);
  const c = /^customers\/external\/(.+)\/state$/.exec(k);
  if (c) { const a = Object.values(PO.subs).filter(s => s.customer.external_id === c[1]); return a.length ? out({ active_subscriptions: a.filter(s => ['active', 'trialing'].includes(s.status)).map(({ customer, ...s }) => s) }) : out({ error: 'ResourceNotFound' }, 404); }
  if (!s) return out({ error: 'ResourceNotFound' }, 404);
  if (m === 'DELETE') { if (s.status === 'canceled') return out({ error: 'AlreadyCanceledSubscription' }, 403); s.status = 'canceled'; }
  if (m === 'PATCH') s.cancel_at_period_end = b.cancel_at_period_end;
  return out(s);
};
export const mails = [], tgs = [];
export const G = { claims: {}, last: {} };
export const flags = { mailFail: 0, tg403: 0 };
const DEF = {
  profiles: () => ({ name: '', data: {}, email_verified: false, telegram_chat_id: null, telegram_username: null, notify_email: true, notify_telegram: true, notify_plan: false, two_factor_enabled: true, role: 'user', blocked: false, plan: 'free', plan_expires_at: null, plan_period: null, plan_at: null, pay_customer_id: null, pay_sub_id: null, pay_next: null, pay_renew: false, pay_tries: 0, pay_amount: null, last_seen: null, created_at: new Date().toISOString() }),
  feedback: () => ({ id: randomUUID(), status: 'new', created_at: new Date().toISOString() }),
  otp_codes: () => ({ id: randomUUID(), attempts: 0, used_at: null, created_at: new Date().toISOString() }),
};
DEF.pay_orders = () => ({ status: 'new', payment_id: null, card: null, till: null, created_at: new Date().toISOString() });
DEF.ai_memory = () => ({ id: randomUUID(), created_at: new Date().toISOString() });
DEF.ai_training_logs = () => ({ id: randomUUID(), user_feedback: null, is_reference: false, created_at: new Date().toISOString() });
const PK = { ai_memory: ['id'], ai_insights: ['user_id', 'topic'], ai_daily: ['user_id', 'day'], ai_training_logs: ['id'], profiles: ['id'], otp_codes: ['id'], telegram_links: ['token_hash'], saved_unis: ['user_id', 'uni_id'], notification_log: ['user_id', 'day', 'channel'], feedback: ['id'], ai_usage: ['id'], hits: ['k'], activity: ['user_id', 'day'], settings: ['key'], content: ['kind', 'id'], billing_events: ['id'], pay_orders: ['id'], admin_log: ['id'] };
const val = v => (v === 'null' ? null : v === 'true' ? true : v === 'false' ? false : v);
const pass = (r, q) => [...q].every(([k, v]) => {
  if (['select', 'order', 'limit', 'offset', 'on_conflict', 'columns'].includes(k)) return true;
  const i = v.indexOf('.'), op = v.slice(0, i), x = v.slice(i + 1), a = r[k];
  if (op === 'eq') return String(a) === x;
  if (op === 'lt') return a != null && String(a) < x;
  if (op === 'neq') return String(a) !== x;
  if (op === 'is') return a === val(x);
  if (op === 'gt') return a != null && String(a) > x;
  if (op === 'gte') return a != null && String(a) >= x;
  if (op === 'in') return x.slice(1, -1).split(',').map(s => s.replace(/"/g, '')).includes(String(a));
  throw Error('op ' + op);
});
export const start = port => new Promise(res => {
  const s = createServer(async (req, rs) => {
    let t = ''; for await (const c of req) t += c;
    if (req.url === '/token') { const q = new URLSearchParams(t); G.last = Object.fromEntries(q); rs.writeHead(q.get('code') === 'good' ? 200 : 400, { 'content-type': 'application/json' }); return rs.end(JSON.stringify({ id_token: 'x.' + Buffer.from(JSON.stringify(G.claims)).toString('base64url') + '.y' })); }
    if (/^\/(init_payment|make_recurring_payment|get_status3\.php)$/.test(req.url)) return pay(req.url.slice(1), Object.fromEntries(new URLSearchParams(t)), rs);
    const b = t ? JSON.parse(t) : null, u = new URL(req.url, 'http://x'), out = (o, c = 200) => { rs.writeHead(c, { 'content-type': 'application/json' }); rs.end(o === undefined ? '' : JSON.stringify(o)); }, p = u.pathname;
    try {
      if (p.startsWith('/v1/') && p !== '/v1/chat/completions') return polar(req, p, b, out);
      if (p === '/emails') { if (flags.mailFail) return out({ message: 'no' }, 500); mails.push(b); return out({ id: '1' }); }
      if (p.startsWith('/bot')) { if (flags.tg403) return out({ ok: false, error_code: 403, description: 'blocked' }, 403); tgs.push(b); return out({ ok: true, result: {} }); }
      if (p === '/auth/v1/admin/users') { if (T.users.some(x => x.email === b.email)) return out({ msg: 'exists' }, 422); const x = { id: randomUUID(), email: b.email, password: b.password, app_metadata: b.app_metadata }; T.users.push(x); return out({ id: x.id, email: x.email }); }
      const m = p.match(/^\/auth\/v1\/admin\/users\/(.+)/);
      if (m) { const x = T.users.find(x => x.id === m[1]); if (req.method === 'DELETE') { T.users.splice(T.users.indexOf(x), 1); T.pay_orders.forEach(r => { if (r.user_id === m[1]) r.user_id = null; }); for (const k in PK) T[k] = T[k].filter(r => (r.user_id ?? r.id) !== m[1]); return out({}); } if (req.method !== 'GET') Object.assign(x, b); return out({ id: x.id, email: x.email, app_metadata: x.app_metadata }); }
      if (p === '/auth/v1/token') { const x = T.users.find(x => x.email === b.email && x.password === b.password); return x ? out({ access_token: 'a.b.c', refresh_token: 'r', token_type: 'bearer', expires_in: 3600, user: { id: x.id, email: x.email } }) : out({ error_code: 'invalid_credentials', msg: 'Invalid login credentials' }, 400); }
      if (p === '/rest/v1/rpc/use_otp') {
        const r = T.otp_codes.filter(x => x.user_id === b.p_user && x.purpose === b.p_purpose && !x.used_at).at(-1);
        if (!r) return out('none'); if (new Date(r.expires_at) < new Date()) return out('expired'); if (r.attempts >= 5) return out('locked');
        if (r.code_hash === b.p_hash) { r.used_at = 'x'; return out('ok'); } r.attempts++; return out(r.attempts >= 5 ? 'locked' : 'wrong');
      }
      if (p === '/v1/chat/completions') {
        AI.reqs.push({ ...b, auth: req.headers.authorization });
        if (AI.status !== 200) return out({ error: { message: 'secret detail' } }, AI.status);
        if (AI.kill === b.model) return out({ error: { message: 'model gone' } }, 404);
        /* строгий режим как у OpenAI: каждый объект закрыт и все поля обязательны, иначе 400 */
        const loose = o => !!o && typeof o === 'object' && ((o.type === 'object' && (o.additionalProperties !== false || String(Object.keys(o.properties || {}).sort()) !== String([...(o.required || [])].sort()))) || Object.values(o).some(loose));
        if (b.response_format && loose(b.response_format.json_schema?.schema)) return out({ error: { message: "Invalid schema for response_format: 'additionalProperties' is required to be supplied and to be false" } }, 400);
        const usage = { prompt_tokens: 100, completion_tokens: 20 }, sch = b.response_format?.json_schema?.name;
        if (sch) { const v = AI.say[sch], c = typeof v === 'function' ? v(b) : v; return out({ choices: [{ message: { content: typeof c === 'string' ? c : JSON.stringify(c ?? {}) }, finish_reason: 'stop' }], usage }); }
        const lastU = b.messages.findLast(x => x.role === 'user')?.content, want = typeof lastU === 'string' && lastU.match(/ЗОВИ (\w+) (\{.*\})/);
        if (want && b.stream && b.tools && b.tool_choice !== 'none' && !b.messages.some(x => x.role === 'tool')) {
          rs.writeHead(200, { 'content-type': 'text/event-stream' }); const h = want[2].length >> 1;
          for (const x of [{ choices: [{ delta: { tool_calls: [{ index: 0, id: 'c1', function: { name: want[1], arguments: '' } }] } }] }, { choices: [{ delta: { tool_calls: [{ index: 0, function: { arguments: want[2].slice(0, h) } }] } }] }, { choices: [{ delta: { tool_calls: [{ index: 0, function: { arguments: want[2].slice(h) } }] }, finish_reason: 'tool_calls' }] }, { choices: [], usage }]) rs.write(`data: ${JSON.stringify(x)}\n\n`);
          return rs.end('data: [DONE]\n\n');
        }
        if (!b.stream) return out({ choices: [{ message: { content: 'готово' }, finish_reason: 'stop' }], usage });
        rs.writeHead(200, { 'content-type': 'text/event-stream' });
        for (const x of [{ choices: [{ delta: { content: 'При' } }] }, { choices: [{ delta: { content: 'вет' }, finish_reason: 'stop' }] }, { choices: [], usage }]) rs.write(`data: ${JSON.stringify(x)}\n\n`);
        return rs.end('data: [DONE]\n\n');
      }
      if (p.startsWith('/rest/v1/rpc/')) {
        const f = p.slice(13), h = T.hits.find(x => x.k === b?.p_key);
        if (f === 'hit') { const t = Date.now(); if (h && Date.parse(h.until) > t) return out(++h.n); const n = { k: b.p_key, n: 1, until: new Date(t + b.p_secs * 1000).toISOString() }; h ? Object.assign(h, n) : T.hits.push(n); return out(1); }
        if (f === 'unhit') { if (h) h.n--; return out(null); }
        if (f === 'ai_spent') return out(T.ai_usage.reduce((n, x) => n + +x.cost, 0));
        if (f === 'admin_stats') return out({ users: T.profiles.length, active7: 12, saved: 84, pro: 2, tickets: 2, ai_day: 14, ai_month: 312, cost_day: 0.0042, cost_month: 0.1261, days: T.admin_days || [] });
        if (f === 'admin_users') return out({ total: T.profiles.length, rows: T.profiles.map(x => ({ id: x.id, email: x.email, name: x.name, created_at: x.created_at, verified: x.email_verified, role: x.role, blocked: x.blocked, plan: x.plan, plan_expires_at: x.plan_expires_at, ank: x.data.ank, saved: 0 })) });
      }
      const k = p.replace('/rest/v1/', ''), q = u.searchParams, pref = req.headers.prefer || '', one = (req.headers.accept || '').includes('vnd.pgrst.object');
      if (!T[k]) return out({ message: 'нет таблицы ' + k }, 404);
      const give = a => (one ? (a.length === 1 ? out(a[0]) : out({ code: 'PGRST116', message: 'rows', details: `The result contains ${a.length} rows` }, 406)) : out(a));
      if (req.method === 'GET') {
        let a = T[k].filter(r => pass(r, q)); const o = q.get('order')?.split('.');
        if (o) a = [...a].sort((x, y) => (x[o[0]] < y[o[0]] ? -1 : 1) * (o[1] === 'desc' ? -1 : 1));
        if (q.get('limit')) a = a.slice(+q.get('offset') || 0, (+q.get('offset') || 0) + +q.get('limit'));
        if (q.get('select')?.includes('plan:data')) a = a.map(r => ({ ...r, plan: r.data.planLine ?? null, n: r.data.set?.n ?? null, days: r.data.prep?.days ?? null }));
        return give(a);
      }
      if (req.method === 'POST') {
        const up = pref.includes('merge-duplicates'), a = [];
        for (const r of [b].flat()) { const e = T[k].find(x => PK[k].every(c => x[c] === r[c]) && PK[k].every(c => r[c] !== undefined)); if (e && !up) return out({ code: '23505', message: 'duplicate' }, 409); if (e) { Object.assign(e, r); a.push(e); } else { const n = { ...(DEF[k]?.() || {}), ...r }; T[k].push(n); a.push(n); } }
        return pref.includes('return=representation') ? give(a) : out(undefined, 201);
      }
      const hit = T[k].filter(r => pass(r, q));
      if (req.method === 'PATCH') hit.forEach(r => Object.assign(r, b)); else T[k] = T[k].filter(r => !hit.includes(r));
      return pref.includes('return=representation') ? give(hit) : (rs.writeHead(204), rs.end());
    } catch (e) { console.error(e); out({ message: String(e) }, 500); }
  }).listen(port, '127.0.0.1', () => res(s));
});
