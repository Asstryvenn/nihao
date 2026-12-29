/* Кладёт сайт в public/ и включает в нём сервер */
import { cpSync, rmSync, readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { build, verify, siteLd, alt } from './seo.mjs';
import { kb } from './kb.mjs';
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
if (has('OPENAI_API_KEY')) g = swap(g, 'ai:false', 'ai:true');
if (has('OPENAI_API_KEY', 'AZURE_SPEECH_KEY', 'AZURE_SPEECH_REGION')) g = swap(g, 'say:false', 'say:true');
if (process.env.SELL_PRO === '1') g = swap(g, 'sell:false', 'sell:true');
if (has('POLAR_ACCESS_TOKEN', 'POLAR_WEBHOOK_SECRET', 'POLAR_PRODUCT_MONTH', 'POLAR_PRODUCT_YEAR')) g = swap(g, "pay:''", "pay:'polar'");
writeFileSync(f, g);
/* сменились ключи: браузеры берут свежую копию, а не старую из памяти */
const w = at('../public/sw.js'), mark = (g.includes('google:true') ? 'g' : '') + (g.includes('mail:true') ? 'm' : '') + (g.includes('ai:true') ? 'a' : '') + (g.includes('say:true') ? 'v' : '') + (g.includes('sell:true') ? 's' : '') + (g.includes("pay:'polar'") ? 'p' : '');
writeFileSync(w, swap(readFileSync(w, 'utf8'), "C='nihao-'+V", `C='nihao-'+V+'${mark}'`));
/* адрес сайта, страницы для поиска, карта сайта и коды подтверждения */
const P = 'https://feiluna.com/', given = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, ''), url = given.startsWith('https://') ? given : P.slice(0, -1);
const e = at('../public/404.html'); writeFileSync(e, swap(readFileSync(e, 'utf8'), '"/nihao/', '"/'));
const seo = build({ from, to: at('../public'), url });
writeFileSync(at('../seo-pages.json'), JSON.stringify(seo.pages.filter(x => !x.home).map(({ source, destination }) => ({ source, destination }))));
const home = seo.pages.find(x => x.home), h = at('../public/index.html');
let m = swap(readFileSync(h, 'utf8'), P, url + '/');
m = swap(m, '<main id="main"></main>', `<main id="main"><div class="wrap">${home.body}</div></main>`);
m = swap(m, '</head>', `${alt(url, '')}${verify()}<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': siteLd(url) }).replace(/</g, '\\u003c')}</script></head>`);
writeFileSync(h, m);
/* полная база профессоров остаётся на сервере, в открытых файлах по три человека на вуз */
const pf = at('../public/data/profs.json'), all = JSON.parse(readFileSync(pf, 'utf8')), cnt = {};
writeFileSync(at('../profs.json'), JSON.stringify(all));
const know = kb({ from, profs: all, to: at('../kb.json') });
writeFileSync(pf, JSON.stringify(all.filter(p => (cnt[p.u] = (cnt[p.u] || 0) + 1) <= 3)));
/* отпечатки своих встроенных скриптов: чужой скрипт в страницу не встанет */
const hs = new Set(), walk = d => readdirSync(d, { withFileTypes: true }).forEach(x => {
  const p = d + '/' + x.name;
  if (x.isDirectory()) return walk(p);
  if (!p.endsWith('.html')) return;
  for (const s of readFileSync(p, 'utf8').matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([^]*?)<\/script>/g)) if (!/type="application\/ld\+json"/.test(s[1]) && s[2].trim()) hs.add(`'sha256-${createHash('sha256').update(s[2]).digest('base64')}'`);
});
walk(at('../public').replace(/\/$/, ''));
writeFileSync(at('../csp.json'), JSON.stringify([...hs]));
console.log(`Сайт скопирован в public/, страниц для поиска: ${seo.pages.length}` + (seo.miss.length ? `, без перевода: ${seo.miss.length}\n${seo.miss.slice(0, 40).join('\n')}` : ''));
console.log(`База для ИИ: вузов ${know.u}, в справочнике ${know.d}, профессоров ${know.p}, тем CSCA ${know.th}, задач ${know.q}, ${know.kb} КБ`);
