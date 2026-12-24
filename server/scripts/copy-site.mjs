/* Кладёт сайт в public/ и включает в нём сервер */
import { cpSync, rmSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build, verify, siteLd, alt } from './seo.mjs';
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
writeFileSync(f, g);
/* сменились ключи: браузеры берут свежую копию, а не старую из памяти */
const w = at('../public/sw.js'), mark = (g.includes('google:true') ? 'g' : '') + (g.includes('mail:true') ? 'm' : '');
writeFileSync(w, swap(readFileSync(w, 'utf8'), "C='nihao-'+V", `C='nihao-'+V+'${mark}'`));
/* адрес сайта, страницы для поиска, карта сайта и коды подтверждения */
const P = 'https://feiluna.com/', given = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, ''), url = given.startsWith('https://') ? given : P.slice(0, -1);
const e = at('../public/404.html'); writeFileSync(e, swap(readFileSync(e, 'utf8'), '"/nihao/', '"/'));
const ver = (/V='(\d+)'/.exec(readFileSync(w, 'utf8')) || [])[1] || '0', seo = build({ from, to: at('../public'), url, ver });
writeFileSync(at('../seo-pages.json'), JSON.stringify(seo.pages.filter(x => !x.home).map(({ source, destination }) => ({ source, destination }))));
const home = seo.pages.find(x => x.home), h = at('../public/index.html');
let m = swap(readFileSync(h, 'utf8'), P, url + '/');
m = swap(m, '<main id="main"></main>', `<main id="main"><div class="wrap">${home.body}</div></main>`);
m = swap(m, '</head>', `${alt(url, '')}${verify()}<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': siteLd(url) }).replace(/</g, '\\u003c')}</script></head>`);
writeFileSync(h, m);
console.log(`Сайт скопирован в public/, страниц для поиска: ${seo.pages.length}` + (seo.miss.length ? `, без перевода: ${seo.miss.length}\n${seo.miss.slice(0, 40).join('\n')}` : ''));
