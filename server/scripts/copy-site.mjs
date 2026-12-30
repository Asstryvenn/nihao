/* Кладёт сайт в public/ и включает в нём сервер */
import { cpSync, rmSync, readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { build, verify, siteLd, alt } from './seo.mjs';
import { kb } from './kb.mjs';
import vm from 'node:vm';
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
/* скорость: стили одним файлом, словарь отдельно для каждого языка (русскому он не нужен), скрипты без лишних пробелов.
   Правим уже копию в public/, исходники в site/ остаются читаемыми */
const pub = p => at('../public/' + p);
const slim = html => {
  const css = [...html.matchAll(/<link rel="stylesheet" href="css\/([\w.]+)\?v=(\d+)">/g)];
  if (css.length < 5) throw new Error('Не нашёл стили в index.html');
  writeFileSync(pub('css/all.css'), css.map(m => readFileSync(pub('css/' + m[1]), 'utf8').replace(/\/\*[^]*?\*\//g, '')).join('\n'));
  let n = html; css.forEach((m, i) => { n = n.replace(m[0], i ? '' : `<link rel="stylesheet" href="css/all.css?v=${m[2]}">`); });
  const c = vm.createContext({ window: { I18N: {} } }); for (const x of ['i18n', 'i18n_uni']) vm.runInContext(readFileSync(pub(`js/${x}.js`), 'utf8'), c);
  for (const l of ['en', 'kk']) writeFileSync(pub(`js/i18n_${l}.js`), `window.I18N.${l}=${JSON.stringify(c.window.I18N[l])};`);
  n = swap(n, 'window.I18N={};', 'window.I18N={};window.I18S=1;');
  const v = css[0][2], t = x => `<script src="js/${x}.js?v=${v}"></script>`;
  n = swap(n, t('i18n_uni'), '');
  return swap(n, t('i18n'), `<script>(function(){var l=document.documentElement.dataset.pg?document.documentElement.lang:'en';if(!document.documentElement.dataset.pg)try{var z=JSON.parse(localStorage.getItem('china-uni-v1')||'{}');l=z.sn&&z.sn.en1&&z.lang||'en'}catch(e){}if(l==='en'||l==='kk')document.write('<script src="js/i18n_'+l+'.js?v=${v}"><\\/script>')})()</script>`);
};
{ const i = pub('index.html'); writeFileSync(i, slim(readFileSync(i, 'utf8')));
  let q = readFileSync(w, 'utf8'); const css = q.match(/'css\/[^']+',/g); css.forEach((x, k) => { q = q.replace(x, k ? '' : "'css/all.css',"); });
  writeFileSync(w, swap(swap(q, "'js/i18n.js',", "'js/i18n_en.js',"), "'js/i18n_uni.js',", '')); }
/* адрес сайта, страницы для поиска, карта сайта и коды подтверждения */
const P = 'https://feiluna.com/', given = (process.env.NEXT_PUBLIC_SITE_URL || '').replace(/\/$/, ''), url = given.startsWith('https://') ? given : P.slice(0, -1);
const e = at('../public/404.html'); writeFileSync(e, swap(readFileSync(e, 'utf8'), '"/nihao/', '"/'));
const seo = build({ from, to: at('../public'), url, shell: readFileSync(pub('index.html'), 'utf8') });
writeFileSync(at('../seo-pages.json'), JSON.stringify(seo.pages.filter(x => !x.home).map(({ source, destination }) => ({ source, destination }))));
const home = seo.pages.find(x => x.home), h = at('../public/index.html');
let m = swap(readFileSync(h, 'utf8'), P, url + '/');
/* h0: пока грузится сайт, фото из этого текста не занимают сеть (стиль в index.html). Без скриптов data-theme нет, и фото видны */
m = swap(m, '<main id="main"></main>', `<main id="main"><div class="wrap h0">${home.body}</div></main>`);
m = swap(m, '</head>', `${alt(url, '')}${verify()}<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': siteLd(url) }).replace(/</g, '\\u003c')}</script></head>`);
writeFileSync(h, m);
/* полная база профессоров остаётся на сервере, в открытых файлах по три человека на вуз */
const pf = at('../public/data/profs.json'), all = JSON.parse(readFileSync(pf, 'utf8')), cnt = {};
writeFileSync(at('../profs.json'), JSON.stringify(all));
/* слово дня для писем: только слова с примером на трёх языках, от двух иероглифов: у одиночных слишком много значений.
   Порядок перемешан один раз и навсегда, чтобы соседние дни не были похожи */
{ const d = f => JSON.parse(readFileSync(from + '/data/' + f + '.json', 'utf8')), kk = d('hsk_kk'), mix = s => createHash('sha256').update(s).digest('hex'), mean = s => { for (const p of s.split(';')) { const x = p.replace(/\([^)]*\)?/g, '').replace(/\s+/g, ' ').trim(); if (x) return x; } return ''; };
  const a = d('hsk3_words').filter(x => x[0].length > 1 && x[5]?.length > 3 && x[5].slice(0, 4).every(Boolean) && kk.w[x[0]] && kk.e[x[5][2]] && mean(x[3])).map(x => [x[0], x[1], [mean(x[3]), x[2], kk.w[x[0]]], x[4], x[5][0], x[5][1], [x[5][3], x[5][2], kk.e[x[5][2]]]]).sort((p, q) => (mix(p[0]) < mix(q[0]) ? -1 : 1));
  const g = [a.filter(x => x[3] === 1), a.filter(x => x[3] === 2), a.filter(x => x[3] > 2)];
  if (g.some(x => x.length < 20)) throw new Error('Мало слов для «Слова дня»: ' + g.map(x => x.length));
  writeFileSync(at('../slova.json'), JSON.stringify(g)); console.log('Слово дня: ' + g.map(x => x.length).join(', ')); }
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
