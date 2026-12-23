/* Кладёт сайт в public/ и включает в нём сервер */
import { cpSync, rmSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const at = p => fileURLToPath(new URL(p, import.meta.url));
const from = [at('../../site'), at('../../docs')].find(p => existsSync(p + '/index.html'));
if (!from) throw new Error('Не нашёл папку сайта');
rmSync(at('../public'), { recursive: true, force: true });
cpSync(from, at('../public'), { recursive: true, filter: p => !/\/z[a-z]+\.html$/.test(p) });
const f = at('../public/js/content.js'), s = readFileSync(f, 'utf8'), n = s.replace("const SERVER={api:''", "const SERVER={api:'/api'");
if (n === s) throw new Error('Не нашёл SERVER в content.js');
/* вход включается по частям: чего нет в ключах, того нет и на странице */
const has = (...k) => k.every(x => process.env[x]);
const swap = (t, a, b) => { if (!t.includes(a)) throw new Error('Не нашёл в сайте: ' + a); return t.replaceAll(a, b); };
let g = n;
if (has('GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET')) g = swap(g, 'google:false', 'google:true');
if (has('RESEND_API_KEY', 'EMAIL_FROM')) g = swap(g, 'mail:false', 'mail:true');
g = swap(g, 'Всё это лежит в памяти твоего браузера, на наш сервер ничего не уходит.', 'Без входа всё это лежит только в памяти твоего браузера. Если ты вошёл в аккаунт, данные хранятся ещё и в нашей базе Supabase, чтобы прогресс был на всех устройствах.');
g = swap(g, 'Сам пароль мы не сохраняем. В браузере остаётся только его зашифрованный отпечаток, по нему проверяется вход на этом устройстве.', 'Сам пароль мы не видим и не храним. При входе через Google пароля у нас нет вообще. При входе по почте Supabase хранит только его отпечаток.');
g = swap(g, 'Если мы начнём хранить данные на сервере, сначала обновим этот текст и попросим согласие.', 'Если правила поменяются, обновим этот текст и дату вверху.');
writeFileSync(f, g);
/* адрес сайта в служебных страницах */
const P = 'https://asstryvenn.github.io/nihao/', url = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, '');
const e = at('../public/404.html'); writeFileSync(e, swap(readFileSync(e, 'utf8'), '"/nihao/', '"/'));
if (url.startsWith('https://')) { const h = at('../public/index.html'); writeFileSync(h, swap(readFileSync(h, 'utf8'), P, url + '/')); }
console.log('Сайт скопирован в public/');
