/* npm run build && npm test: вся серверная часть на заменителях, настоящие ключи не нужны */
import { spawn } from 'node:child_process';
import { start, G as GG, T, mails, tgs, flags } from './fake.mjs';
const FP = 8931, P = 8932, B = `http://127.0.0.1:${P}`, F = `http://127.0.0.1:${FP}`;
const env = { ...process.env, NODE_ENV: 'production', INSECURE_COOKIES: '1', MAIL_GAP_MS: '0', NEXT_PUBLIC_SITE_URL: 'https://nihao.test', SUPABASE_URL: F, SUPABASE_ANON_KEY: 'a', SUPABASE_SERVICE_ROLE_KEY: 's', SESSION_SECRET: 'test-session', GOOGLE_CLIENT_ID: 'gid', GOOGLE_CLIENT_SECRET: 'gsec', GOOGLE_TOKEN_URL: F + '/token', RESEND_API_KEY: 'r', RESEND_URL: F, EMAIL_FROM: 'Feiluna <no-reply@nihao.test>', TELEGRAM_URL: F, TELEGRAM_BOT_TOKEN: 't', TELEGRAM_BOT_USERNAME: 'nihao_test_bot', TELEGRAM_WEBHOOK_SECRET: 'hook', CRON_SECRET: 'cron', SUPPORT_EMAIL: 'team@nihao.test' };
const fake = await start(FP), app = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', String(P)], { env, stdio: ['ignore', 'ignore', 'pipe'] });
let errs = ''; app.stderr.on('data', d => (errs += d));
for (let i = 0; i < 80; i++) { try { if ((await fetch(B + '/api/health')).ok) break; } catch {} await new Promise(r => setTimeout(r, 250)); }
let n = 0, bad = 0; const t = (name, c, x = '') => { n++; if (!c) { bad++; console.log('НЕ ТАК:', name, x); } };
class C { jar = {}; async f(m, u, b, h = {}) { const r = await fetch(B + '/api' + u, { method: m, headers: { 'content-type': 'application/json', cookie: Object.entries(this.jar).map(x => x.join('=')).join('; '), ...h }, body: b && JSON.stringify(b) }); for (const c of r.headers.getSetCookie()) { const [k, v] = c.split(';')[0].split('='); /Max-Age=0|1970/.test(c) || !v ? delete this.jar[k] : (this.jar[k] = v); } return { s: r.status, ...(await r.json().catch(() => ({}))) }; } }
const code = () => mails.at(-1).subject.slice(0, 6), old = () => T.otp_codes.forEach(x => (x.created_at = new Date(Date.now() - 61e3).toISOString()));
const iso = d => new Date(Date.now() + d * 864e5).toISOString().slice(0, 10);
try {
  { /* страницы для поиска */
    const g = p => fetch(B + p, { redirect: 'manual' }), map = await (await g('/sitemap.xml')).text(), locs = [...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map(x => new URL(x[1])), bad = [], seen = new Map();
    t('карта сайта', locs.length > 100 && locs.every(x => x.origin === locs[0].origin) && /<lastmod>\d{4}-\d\d-\d\d</.test(map), String(locs.length));
    const has = new Set(locs.map(x => x.pathname));
    for (const u of locs) { const r = await g(u.pathname), h = await r.text(), one = re => (h.match(re) || [])[1] || '', title = one(/<title>([^<]+)</), desc = one(/name="description" content="([^"]+)"/);
      const e = []; if (r.status !== 200) e.push(r.status); if (!title || title.length > 70) e.push('title'); if (!desc || desc.length > 170) e.push('description'); for (const x of [title, desc]) { if (seen.has(x)) e.push('повтор с ' + seen.get(x)); seen.set(x, u.pathname); }
      if (new URL(one(/rel="canonical" href="([^"]+)"/) || 'http://x').pathname !== u.pathname) e.push('canonical'); if ((h.match(/<h1/g) || []).length !== 1) e.push('h1'); for (const o of ['og:title', 'og:description', 'og:image', 'og:url']) if (!h.includes(`property="${o}"`)) e.push(o);
      try { const g = JSON.parse(one(/application\/ld\+json">([^]*?)<\/script>/))['@graph'], y = g.map(x => x['@type']); if (!y.includes('Organization') || (['/', '/ru', '/kk'].includes(u.pathname) ? !y.includes('WebSite') : !y.includes('BreadcrumbList'))) e.push('разметка'); } catch { e.push('ld+json'); }
      if (/name="robots"[^>]*noindex/.test(h) || r.headers.get('x-robots-tag')) e.push('noindex'); if (!/^\/(ru|kk)(\/|$)/.test(u.pathname) && u.pathname !== '/' && /[а-яё]/i.test(h.replace(/<script[^]*?<\/script>/g, ''))) e.push('русский текст');
      if (u.pathname !== '/') for (const m of h.matchAll(/href="(\/[^"#?]*)"/g)) if (!has.has(m[1]) && !/^\/(img|css|privacy|terms|manifest)/.test(m[1])) e.push('ссылка ' + m[1]);
      if (e.length) bad.push(u.pathname + ': ' + e.join(', ')); }
    t('мета, h1, разметка и ссылки', !bad.length, bad.slice(0, 6).join(' | '));
    const rb = await (await g('/robots.txt')).text(); t('robots.txt', /Disallow: \/api\//.test(rb) && /Sitemap: https:\/\/\S+\/sitemap\.xml/.test(rb));
    for (const p of ['/no-such-page', '/ru/universities/nope']) { const r = await g(p), h = await r.text(); t('404 ' + p, r.status === 404 && /noindex/.test(h) && h.includes('/universities')); }
    t('служебное закрыто', (await g('/p/faq.html')).headers.get('x-robots-tag') === 'noindex' && (await g('/api/health')).headers.get('x-robots-tag') === 'noindex');
  }
  const home = await (await fetch(B + '/')).text(); t('сайт открывается', home.includes('Feiluna')); for (const p of ['privacy', 'terms']) { const r = await fetch(B + '/' + p, { redirect: 'manual' }); t('прямой адрес /' + p, r.status === 307 && r.headers.get('location') === '/#' + p, r.status + ' ' + r.headers.get('location')); } t('защитные заголовки', (await fetch(B + '/')).headers.get('content-security-policy')?.includes('frame-ancestors')); t('сервер включён в сайте', (await (await fetch(B + '/js/content.js')).text()).includes("api:'/api'"));
  const a = new C(); let r;
  t('без входа 401', (await a.f('GET', '/me')).s === 401);
  t('слабый пароль', (await a.f('POST', '/auth/register', { email: 'a@b.co', password: '123' })).s === 400);
  t('чужой сайт', (await a.f('POST', '/auth/register', {}, { origin: 'https://evil.test' })).s === 403);
  r = await a.f('POST', '/auth/register', { email: ' A@b.co ', password: 'Panda-2026', name: 'Тест' }); t('регистрация просит код', r.next === 'code', JSON.stringify(r));
  t('письмо ушло', mails.length === 1 && mails[0].to[0] === 'a@b.co' && /^\d{6}$/.test(code())); t('код хранится хешем', !JSON.stringify(T.otp_codes).includes(code()));
  t('до кода входа нет', (await a.f('GET', '/me')).s === 401);
  r = await a.f('GET', '/auth/otp'); t('страница кода знает почту', r.s === 200 && r.email === 'a@b.co' && r.purpose === 'signup' && r.wait > 0 && r.wait <= 60, JSON.stringify(r)); t('без входа почту не выдаём', (await new C().f('GET', '/auth/otp')).s === 401);
  r = await a.f('POST', '/auth/otp/send'); t('повтор раньше 60 с', r.s === 429 && r.wait > 0 && r.wait <= 60);
  const wrong = code() === '000000' ? '111111' : '000000';
  for (let i = 0; i < 4; i++) t('неверный код', (await a.f('POST', '/auth/otp/verify', { code: wrong })).state === 'wrong');
  t('пятая попытка блокирует', (await a.f('POST', '/auth/otp/verify', { code: wrong })).state === 'locked'); t('верный после блокировки не проходит', (await a.f('POST', '/auth/otp/verify', { code: code() })).s === 429);
  old(); t('новый код', (await a.f('POST', '/auth/otp/send')).s === 200); r = await a.f('POST', '/auth/otp/verify', { code: code() }); t('код принят', r.next === 'done', JSON.stringify(r));
  r = await a.f('GET', '/me'); t('профиль', r.email === 'a@b.co' && r.name === 'Тест' && !r.telegram.on); t('код одноразовый', T.otp_codes.every(x => x.used_at));
  t('занятая почта', (await new C().f('POST', '/auth/register', { email: 'a@b.co', password: 'Panda-2026' })).s === 409);
  const b = new C(); t('чужой пароль', (await b.f('POST', '/auth/login', { email: 'a@b.co', password: 'nope' })).s === 401);
  old(); t('вход просит код', (await b.f('POST', '/auth/login', { email: 'a@b.co', password: 'Panda-2026' })).next === 'code'); T.otp_codes.at(-1).expires_at = '2020-01-01T00:00:00Z'; t('старый код', (await b.f('POST', '/auth/otp/verify', { code: code() })).state === 'expired');
  await a.f('PATCH', '/me', { two_factor_enabled: false, telegram_chat_id: 5, email_verified: false }); t('лишние поля не пишутся', T.profiles[0].telegram_chat_id === null && T.profiles[0].email_verified);
  old(); t('выключить код нельзя', (await b.f('POST', '/auth/login', { email: 'a@b.co', password: 'Panda-2026' })).next === 'code' && T.profiles[0].two_factor_enabled !== false && (await b.f('GET', '/me')).s === 401); t('вход по паролю с кодом', (await b.f('POST', '/auth/otp/verify', { code: code() })).next === 'done' && (await b.f('GET', '/me')).s === 200);
  const f = new C(); f.jar.nihao_s = a.jar.nihao_s.slice(0, -3) + 'abc'; t('подделка cookie', (await f.f('GET', '/me')).s === 401); f.jar.nihao_s = seal(); function seal() { return a.jar.nihao_pre || 'x.y'; } t('чужой вид cookie', (await f.f('GET', '/me')).s === 401);
  old(); const c = new C(); r = await c.f('POST', '/auth/reset', { email: 'a@b.co' }); const r2 = await new C().f('POST', '/auth/reset', { email: 'no@b.co' }); t('сброс не выдаёт аккаунты', JSON.stringify(r) === JSON.stringify(r2));
  { const x = new C(); await x.f('POST', '/auth/reset', { email: 'no@b.co' }); t('сброс не выдаёт почту', JSON.stringify(await c.f('GET', '/auth/otp')) === JSON.stringify(await x.f('GET', '/auth/otp')) && (await c.f('GET', '/auth/otp')).email === ''); }
  t('пароль до кода нельзя', (await c.f('POST', '/auth/password', { password: 'New-panda-1' })).s === 401); t('код сброса', (await c.f('POST', '/auth/otp/verify', { code: code() })).next === 'password'); t('новый пароль', (await c.f('POST', '/auth/password', { password: 'New-panda-1' })).next === 'done' && (await c.f('GET', '/me')).s === 200); t('старые входы закрыты', (await a.f('GET', '/me')).s === 401); a.jar = { ...c.jar }; b.jar = { ...c.jar }; t('старый пароль не подходит', (await b.f('POST', '/auth/login', { email: 'a@b.co', password: 'Panda-2026' })).s === 401);
  const hook = (text, id = 77, sec = 'hook') => fetch(B + '/api/telegram/webhook', { method: 'POST', headers: { 'x-telegram-bot-api-secret-token': sec, 'content-type': 'application/json' }, body: JSON.stringify({ message: { text, chat: { id, type: 'private' }, from: { username: 'panda' } } }) });
  r = await a.f('POST', '/telegram/link'); const tok = r.url.split('start=')[1]; t('ссылка на бота', r.url.startsWith('https://t.me/nihao_test_bot?start=') && tok.length === 32); t('токен хранится хешем', !JSON.stringify(T.telegram_links).includes(tok));
  t('чужой webhook', (await hook('/start ' + tok, 77, 'bad')).status === 401 && !T.profiles[0].telegram_chat_id);
  await hook('/start ' + tok); t('привязка', T.profiles[0].telegram_chat_id === 77 && tgs.at(-1).text.includes('подключён')); await hook('/start ' + tok, 88); t('токен одноразовый', T.profiles[0].telegram_chat_id === 77 && tgs.at(-1).text.includes('устарела')); t('статус в профиле', (await a.f('GET', '/me')).telegram.username === 'panda'); t('тестовое сообщение', (await a.f('POST', '/telegram/test')).ok && tgs.at(-1).chat_id === 77);
  r = await a.f('PUT', '/saved', { list: [{ id: 'thu', name: 'Цинхуа <b>', deadline: iso(7), category: 'Грант CSC', missing: ['Паспорт'] }, { id: 'pku', name: 'PKU', deadline: iso(61) }, { id: 'old', name: 'Old', deadline: iso(-1) }, { id: 'z', name: 'Z', deadline: iso(1) }, { id: 'bad', name: 'Bad', deadline: 'завтра' }] }); t('вузы сохранены', r.saved === 5);
  await a.f('PATCH', '/me', { notify_plan: true, data: { planLine: '10 задач по физике' } });
  const cron = s => fetch(B + '/api/cron/daily-deadlines', { headers: { authorization: 'Bearer ' + s } }); t('cron без ключа', (await cron('x')).status === 401);
  const m0 = mails.length, g0 = tgs.length; r = await (await cron('cron')).json(); t('рассылка', r.email === 1 && r.telegram === 1 && !r.errors, JSON.stringify(r)); const M = mails.at(-1), G = tgs.at(-1).text;
  t('в письме только 60 дней', M.html.includes('осталось 7 дней') && M.html.includes('остался 1 день') && !M.html.includes('PKU') && !M.html.includes('Old')); t('имя экранировано', M.html.includes('Цинхуа &lt;b&gt;') && G.includes('Цинхуа &lt;b&gt;')); t('документы, план и ссылка', G.includes('Паспорт') && G.includes('10 задач по физике') && G.includes('https://nihao.test/#vuz-thu')); t('ближайший первым', M.subject.startsWith('Z:')); t('важный срок выделен', G.includes('<b>ОСТАЛОСЬ 7 ДНЕЙ</b>'));
  await cron('cron'); t('второй раз за день не шлёт', mails.length === m0 + 1 && tgs.length === g0 + 1);
  T.notification_log.length = 0; flags.mailFail = 1; flags.tg403 = 1; r = await (await cron('cron')).json(); t('сбой почты виден', r.errors === 1 && !T.notification_log.some(x => x.channel === 'email')); t('блокировка бота отвязывает', T.profiles[0].telegram_chat_id === null); flags.mailFail = flags.tg403 = 0;
  await a.f('PATCH', '/me', { notify_email: false }); T.notification_log.length = 0; const k = mails.length; await cron('cron'); t('письма выключаются', mails.length === k);
  /* серия и сообщения */
  const D = iso(-1), D2 = iso(-2); await a.f('PATCH', '/me', { notify_plan: false, data: { set: { n: { se: 1 } }, prep: { days: [D2, D] } } }); T.notification_log.length = 0; await cron('cron'); t('серия приходит отдельно от дедлайнов', mails.length === k + 1 && mails.at(-1).text.includes('Серия 2 дня') && !mails.at(-1).text.includes('Цинхуа'), mails.at(-1).text);
  await a.f('PATCH', '/me', { data: { set: { n: { se: 1 } }, prep: { days: [D, iso(0)] } } }); T.notification_log.length = 0; await cron('cron'); t('сегодня занимался, не беспокоим', mails.length === k + 1);
  const V = new C(), fb = (o, c = V) => c.f('POST', '/feedback', { kind: 'bug', cat: 'ui', text: 'Не нажимается кнопка', info: { page: '#home', screen: '390×844' }, ...o });
  t('сообщение без входа', (await fb({})).ok && T.feedback[0].category === 'ui' && !T.feedback[0].user_id && T.feedback[0].info.page === '#home' && mails.at(-1).to[0] === 'team@nihao.test'); t('адрес не хранится', !JSON.stringify(T.feedback).includes('127.0.0.1'));
  t('пустое сообщение', (await fb({ text: 'ой' })).s === 400); t('чужой вид', (await fb({ kind: 'x' })).s === 400); t('поддержка просит почту', (await fb({ kind: 'support' })).s === 400); await fb({ kind: 'idea', shot: 'data:text/html;base64,AAAA' }, a); t('сообщение с аккаунтом, чужой файл отброшен', T.feedback[1].user_id === T.profiles[0].id && T.feedback[1].screenshot === null);
  for (let i = 0; i < 8; i++) await fb({}); t('не больше 10 в час', (await fb({})).s === 429 && T.feedback.length === 10);
  /* Google */
  const go = async (cl, over = {}, qs = {}) => {
    const H = () => ({ cookie: Object.entries(cl.jar).map(x => x.join('=')).join('; ') }), keep = r => { for (const c of r.headers.getSetCookie()) { const [k, v] = c.split(';')[0].split('='); v ? (cl.jar[k] = v) : delete cl.jar[k]; } };
    const r1 = await fetch(B + '/api/auth/google', { redirect: 'manual', headers: H() }); keep(r1); const u = new URL(r1.headers.get('location'));
    GG.claims = { iss: 'https://accounts.google.com', aud: 'gid', nonce: u.searchParams.get('nonce'), exp: Date.now() / 1000 + 600, email: 'G@b.co', email_verified: true, given_name: 'Гость', ...over };
    const r2 = await fetch(B + '/api/auth/google/callback?' + new URLSearchParams({ code: 'good', state: u.searchParams.get('state'), ...qs }), { redirect: 'manual', headers: H() }); keep(r2); return { u, to: r2.headers.get('location') };
  };
  const g = new C(); let q = await go(g); t('Google: адрес и PKCE', q.u.host === 'accounts.google.com' && q.u.searchParams.get('code_challenge_method') === 'S256' && q.u.searchParams.get('redirect_uri') === 'https://nihao.test/api/auth/google/callback');
  t('Google: просит код', q.to === 'https://nihao.test/?google=code&w=60#kod' && !g.jar.nihao_s && mails.at(-1).to[0] === 'g@b.co' && GG.last.client_secret === 'gsec' && GG.last.code_verifier.length > 40, q.to); t('Google: без кода не пускает', (await g.f('GET', '/me')).s === 401); t('Google: чужой код', (await g.f('POST', '/auth/otp/verify', { code: code() === '000000' ? '111111' : '000000' })).s === 400); t('Google: код подошёл', (await g.f('POST', '/auth/otp/verify', { code: code() })).next === 'done'); r = await g.f('GET', '/me'); t('Google: профиль', r.email === 'g@b.co' && r.name === 'Гость');
  const nu = T.users.length; await go(new C()); t('Google: второй вход без нового аккаунта', T.users.length === nu); old(); flags.mailFail = 1; const gm = new C(), mq = await go(gm); flags.mailFail = 0; t('Google: письмо не ушло, не пускаем', mq.to.includes('google=mail') && !gm.jar.nihao_s && !gm.jar.nihao_pre, mq.to);
  for (const [nm2, o, qs] of [['чужой aud', { aud: 'x' }], ['чужой nonce', { nonce: 'x' }], ['почта не подтверждена', { email_verified: false }], ['устарел', { exp: 1 }], ['чужой iss', { iss: 'https://evil.test' }], ['чужой state', {}, { state: 'x' }], ['плохой код', {}, { code: 'bad' }]]) { const x = new C(), z = await go(x, o, qs); t('Google: ' + nm2, z.to.includes('google=error') && !x.jar.nihao_s, z.to); }
  t('Google: отмена', (await go(new C(), {}, { error: 'access_denied' })).to.includes('google=cancel'));
  const h1 = new C(); await h1.f('POST', '/auth/register', { email: 'v@b.co', password: 'Hacker-2026' }); await go(new C(), { email: 'v@b.co' }); t('Google: чужой пароль сброшен', (await new C().f('POST', '/auth/login', { email: 'v@b.co', password: 'Hacker-2026' })).s === 401);
  /* гонка: чужой меняет пароль, пока человек вводит код */
  const w1 = new C(), w2 = new C(); await w1.f('POST', '/auth/register', { email: 'w@b.co', password: 'Victim-2026' }); const wc = code(); await w2.f('POST', '/auth/register', { email: 'w@b.co', password: 'Hacker-2026' }); t('код не подтверждает чужой пароль', (await w1.f('POST', '/auth/otp/verify', { code: wc })).s === 409 && !T.profiles.find(x => x.email === 'w@b.co').email_verified);
  await w1.f('POST', '/auth/register', { email: 'w@b.co', password: 'Victim-2026' }); t('повторная регистрация работает', (await w1.f('POST', '/auth/otp/verify', { code: wc })).next === 'done');
  for (const e of ['g@b.co', 'v@b.co', 'w@b.co']) { const x = T.users.find(z => z.email === e); T.users.splice(T.users.indexOf(x), 1); T.profiles = T.profiles.filter(z => z.id !== x.id); }
  await b.f('POST', '/auth/logout'); t('выход', (await b.f('GET', '/me')).s === 401);
  const o2 = new C(); o2.jar = { ...a.jar }; t('выход везде', (await a.f('POST', '/auth/logout-all')).ok && (await o2.f('GET', '/me')).s === 401 && (await a.f('GET', '/me')).s === 401); T.otp_codes.length = 0; t('снова вход', (await a.f('POST', '/auth/login', { email: 'a@b.co', password: 'New-panda-1' })).next === 'code' && (await a.f('POST', '/auth/otp/verify', { code: code() })).next === 'done'); await a.f('DELETE', '/me'); t('удаление аккаунта', !T.users.length && !T.profiles.length && (await a.f('GET', '/me')).s === 401);
} catch (e) { bad++; console.error(e); } finally { app.kill(); fake.close(); }
console.log(`Проверок ${n}, не прошло ${bad}`); if (bad) console.log(errs.slice(-3000)); process.exit(bad ? 1 : 0);
