/* Страницы для поиска: собираются из тех же данных, что и сайт, на трёх языках.
   Пишет public/p/**.html, sitemap.xml, robots.txt и список адресов seo-pages.json для next.config */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import vm from 'node:vm';
import { pages } from './seo-text.mjs';

export const UPDATED = '2026-12-25'; // день последней сверки данных, меняй вместе с ними
const LANGS = ['en', 'ru', 'kk'], OG = { en: 'en_US', ru: 'ru_RU', kk: 'kk_KZ' };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const slug = s => s.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/* данные берём из файлов сайта, копий не держим */
export function load(dir) {
  const js = f => readFileSync(dir + '/js/' + f, 'utf8'), core = js('core.js'), c = vm.createContext({ window: {}, console });
  const run = s => vm.runInContext(s, c), cut = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('Не нашёл в сайте: ' + a); return s.slice(i, j); };
  for (const f of ['data.js', 'content.js', 'i18n.js', 'i18n_uni.js']) run(js(f));
  run("const st={lang:'ru'},U=DATA.U,by=id=>U.find(u=>u.id===id),nextR=u=>UX[u.id].r.at(-1)||null,human=s=>{const [,m,d]=s.split('-');return +d+' '+MON[m-1]};");
  run(cut(core, 'const DICT=window.I18N', 'const skip=')); run(js('unix.js')); run(/const EN=\{[^}]*\}/.exec(js('views.js'))[0]);
  const g = n => run(n), st = g('st'), T0 = g('T');
  return { U: g('U'), UX: g('UX'), EN: g('EN'), GUIDES: g('GUIDES'), FAQ: g('FAQ'), PD: g('PD'), cscaT: g('cscaT'), WC: g('WC'), MON: g('MON'), MONS: g('MONS'), miss: g('MISS'), T: (l, s) => { st.lang = l; return T0(s); } };
}

const HEAD = "try{document.documentElement.dataset.theme=JSON.parse(localStorage.getItem('china-uni-v1')||'{}').theme==='dark'?'dark':'light'}catch(e){}";
/* с русской или казахской страницы приложение открывается на том же языке */
const LANGJS = l => `document.addEventListener('click',function(e){var a=e.target.closest('a[href^="/#"]');if(!a)return;try{if(!localStorage.getItem('china-uni-v1'))localStorage.setItem('china-uni-v1','{"lang":"${l}","sn":{"en1":1}}')}catch(x){}})`;
const codeOk = v => /^[\w=-]{6,120}$/.test(v || '') ? v : '';
export const verify = (env = process.env) => [['google-site-verification', codeOk(env.GOOGLE_SITE_VERIFICATION)], ['yandex-verification', codeOk(env.YANDEX_VERIFICATION)]].filter(x => x[1]).map(x => `<meta name="${x[0]}" content="${x[1]}">`).join('');

const path = (l, s) => (l === 'en' ? '' : '/' + l) + (s ? '/' + s : '') || '/';
const NAMES = ['Фейлуна', 'Feiluna.com', 'Feiluna AI'];
export const org = url => ({ '@type': 'Organization', '@id': url + '/#org', name: 'Feiluna', alternateName: NAMES, url: url + '/', logo: url + '/img/icon-512.png' });
export const siteLd = url => [org(url), { '@type': 'WebSite', '@id': url + '/#site', url: url + '/', name: 'Feiluna', alternateName: NAMES, inLanguage: LANGS, publisher: { '@id': url + '/#org' } },
  { '@type': 'WebApplication', name: 'Feiluna', url: url + '/', applicationCategory: 'EducationalApplication', operatingSystem: 'Web', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, publisher: { '@id': url + '/#org' } }];
const ld = g => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': g }).replace(/</g, '\\u003c')}</script>`;
export const alt = (url, s) => LANGS.map(l => `<link rel="alternate" hreflang="${l}" href="${url}${path(l, s)}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${url}${path('en', s)}">`;

export function build({ from, to, url, ver }) {
  const D = load(from), out = [], P = pages(D, { slug, esc, path, UPDATED });
  for (const l of LANGS) {
    const list = P(l), at = Object.fromEntries(list.map(p => [p.slug, p])), W = list.ui;
    const link = s => `<a href="${path(l, s)}">${esc(at[s].nav)}</a>`;
    for (const p of list) {
      if (p.slug === '' && l === 'en') { out.push({ l, s: '', body: p.body, title: p.title, desc: p.desc, home: true }); continue; }
      const here = url + path(l, p.slug), img = url + '/' + (p.img || 'img/og.jpg');
      const crumbs = p.slug ? [['', W.home], ...(p.up ? [[p.up, at[p.up].nav]] : []), [p.slug, p.nav]] : [];
      const graph = p.slug ? [org(url), { '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c[1], item: url + path(l, c[0]) })) }, ...(p.ld ? [].concat(p.ld(url, here)) : [])] : siteLd(url);
      const html = `<!DOCTYPE html>
<html lang="${l}" data-theme="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(p.title)}</title><meta name="description" content="${esc(p.desc)}"><link rel="canonical" href="${here}">${alt(url, p.slug)}${verify()}
<meta property="og:type" content="website"><meta property="og:site_name" content="Feiluna"><meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(p.desc)}"><meta property="og:url" content="${here}"><meta property="og:image" content="${img}"><meta property="og:locale" content="${OG[l]}">${LANGS.filter(x => x !== l).map(x => `<meta property="og:locale:alternate" content="${OG[x]}">`).join('')}<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#F7FAFF"><link rel="icon" href="/img/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" href="/img/icon-192.png"><link rel="manifest" href="/manifest.webmanifest">
<script>${HEAD}</script><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400..600&display=swap"><link rel="stylesheet" href="/css/pages.css?v=${ver}">
${ld(graph)}</head><body>
<header class="hd"><div class="w"><a class="logo" href="${path(l, '')}"><img src="/img/icon.svg" alt="" width="34" height="34">Feiluna</a><nav aria-label="${W.menu}">${W.top.map(link).join('')}</nav><div class="lg">${LANGS.map(x => x === l ? `<b>${x === 'kk' ? 'KZ' : x.toUpperCase()}</b>` : `<a href="${path(x, p.slug)}" hreflang="${x}" lang="${x}">${x === 'kk' ? 'KZ' : x.toUpperCase()}</a>`).join('')}</div><a class="btn" href="/#start">${W.open}</a></div></header>
<main class="w">${crumbs.length ? `<nav class="cr" aria-label="${W.crumbs}">${crumbs.map((c, i) => i < crumbs.length - 1 ? `<a href="${path(l, c[0])}">${esc(c[1])}</a>` : `<span aria-current="page">${esc(c[1])}</span>`).join('<i>/</i>')}</nav>` : ''}
${p.body}
${p.rel?.length ? `<section class="rel"><h2>${W.rel}</h2><ul class="lk">${p.rel.map(s => `<li><a href="${path(l, s)}"><b>${esc(at[s].nav)}</b><span>${esc(at[s].sub || '')}</span></a></li>`).join('')}</ul></section>` : ''}</main>
<footer class="ft"><div class="w"><div class="fc"><div><a class="logo" href="${path(l, '')}"><img src="/img/icon.svg" alt="" width="28" height="28" loading="lazy">Feiluna</a><p>${W.about}</p><p><a href="/#support">${W.support}</a></p></div>${W.foot.map(c => `<div><h2>${c[0]}</h2><ul>${c[1].map(s => `<li>${link(s)}</li>`).join('')}</ul></div>`).join('')}</div><p class="sm">${W.legal}</p></div></footer>
<script>${LANGJS(l)}</script></body></html>`;
      const f = `/p${path(l, p.slug) === '/' ? '/index' : path(l, p.slug)}.html`;
      mkdirSync(dirname(to + f), { recursive: true }); writeFileSync(to + f, html);
      out.push({ l, s: p.slug, source: path(l, p.slug), destination: f, title: p.title, desc: p.desc });
    }
  }
  const slugs = [...new Set(out.map(x => x.s))];
  writeFileSync(to + '/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${slugs.flatMap(s => LANGS.map(l => `<url><loc>${url}${path(l, s)}</loc><lastmod>${UPDATED}</lastmod>${LANGS.map(x => `<xhtml:link rel="alternate" hreflang="${x}" href="${url}${path(x, s)}"/>`).join('')}</url>`)).join('\n')}\n</urlset>\n`);
  writeFileSync(to + '/robots.txt', `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${url}/sitemap.xml\n`);
  return { pages: out, miss: [...D.miss] };
}
