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
  /* сколько задач в банке по темам: считаем по файлам, руками не пишем */
  const bank = Object.fromEntries(['math', 'physics', 'chem'].map(k => [k, Object.entries(JSON.parse(readFileSync(`${dir}/data/bank_${k}.json`, 'utf8'))).map(([t, q]) => [t, q.length]).sort((x, y) => y[1] - x[1])]));
  /* теория уроков и термины CSCA: те же файлы, что читает сайт */
  const js1 = f => JSON.parse(readFileSync(`${dir}/data/${f}.json`, 'utf8')), les = { ru: Object.fromEntries(js1('csca_tasks').topics.map(t => [t.subject + ':' + t.topic, t])), en: js1('csca_en'), kk: js1('csca_kk') };
  return { bank, les, terms: js1('terms'), profs: js1('profs'), dirN: +/DIRN=(\d+)/.exec(js('dir.js'))[1], topics: js1('csca_tasks').topics.length, hskN: ['hsk3_words', 'hsk3_words_5', 'hsk3_words_7'].reduce((s, f) => s + js1(f).length, 0), kino: js1('kino'), kf: Object.fromEntries(Object.keys(js1('kino').s).map(k => [k, js1('kf/' + k)])), words: js1('hsk3_words'), wkk: js1('hsk_kk').w, ekk: js1('hsk_kk').e, U: g('U'), UX: g('UX'), EN: g('EN'), GUIDES: g('GUIDES'), FAQ: g('FAQ'), PD: g('PD'), cscaT: g('cscaT'), WC: g('WC'), MON: g('MON'), MONS: g('MONS'), miss: g('MISS'), T: (l, s) => { st.lang = l; return T0(s); } };
}

/* Страница для поиска это тот же index.html, только со своим текстом внутри. Язык берём из адреса.
   После перезагрузки открывается главный экран: так просил владелец сайта */
const START = "(function(){var k='china-uni-v1',n=(performance.getEntriesByType('navigation')[0]||{}).type;try{var s=JSON.parse(localStorage.getItem(k)||'{}');s.lang=document.documentElement.lang;(s.sn=s.sn||{}).en1=1;localStorage.setItem(k,JSON.stringify(s))}catch(e){}if(n==='reload')location.replace('/')})()";
const one = (t, a, b) => { const n = typeof a === 'string' ? t.split(a).length - 1 : (t.match(new RegExp(a.source, 'g')) || []).length; if (n !== 1) throw new Error(`В index.html ожидал одно место, нашёл ${n}: ${a}`); return t.replace(a, () => b); };
const codeOk = v => /^[\w=-]{6,120}$/.test(v || '') ? v : '';
export const verify = (env = process.env) => [['google-site-verification', codeOk(env.GOOGLE_SITE_VERIFICATION)], ['yandex-verification', codeOk(env.YANDEX_VERIFICATION)]].filter(x => x[1]).map(x => `<meta name="${x[0]}" content="${x[1]}">`).join('');

const path = (l, s) => (l === 'en' ? '' : '/' + l) + (s ? '/' + s : '') || '/';
const NAMES = ['Фейлуна', 'Feiluna.com', 'Feiluna AI'];
export const org = url => ({ '@type': 'Organization', '@id': url + '/#org', name: 'Feiluna', alternateName: NAMES, url: url + '/', logo: url + '/img/icon-512.png' });
export const siteLd = url => [org(url), { '@type': 'WebSite', '@id': url + '/#site', url: url + '/', name: 'Feiluna', alternateName: NAMES, inLanguage: LANGS, publisher: { '@id': url + '/#org' } },
  { '@type': 'WebApplication', name: 'Feiluna', url: url + '/', applicationCategory: 'EducationalApplication', operatingSystem: 'Web', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' }, publisher: { '@id': url + '/#org' } }];
const ld = g => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': g }).replace(/</g, '\\u003c')}</script>`;
export const alt = (url, s) => LANGS.map(l => `<link rel="alternate" hreflang="${l}" href="${url}${path(l, s)}">`).join('') + `<link rel="alternate" hreflang="x-default" href="${url}${path('en', s)}">`;

export function build({ from, to, url, shell }) {
  const D = load(from), out = [], P = pages(D, { slug, esc, path, UPDATED });
  for (const l of LANGS) {
    const list = P(l), at = Object.fromEntries(list.map(p => [p.slug, p])), W = list.ui;
    const chain = p => p.up ? [...chain(at[p.up]), [p.up, at[p.up].nav]] : [];
    const link = s => `<a href="${path(l, s)}">${esc(at[s].nav)}</a>`;
    for (const p of list) {
      if (p.slug === '' && l === 'en') { out.push({ l, s: '', body: p.body, title: p.title, desc: p.desc, home: true }); continue; }
      const here = url + path(l, p.slug), img = url + '/' + (p.img || 'img/og.jpg');
      const crumbs = p.slug ? [['', W.home], ...chain(p), [p.slug, p.nav]] : [];
      const graph = p.slug ? [org(url), { '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c[1], item: url + path(l, c[0]) })) }, ...(p.ld ? [].concat(p.ld(url, here)) : [])] : siteLd(url);
      const cr = crumbs.length ? `<nav class="cr" aria-label="${W.crumbs}">${crumbs.map((c, i) => i < crumbs.length - 1 ? `<a href="${path(l, c[0])}">${esc(c[1])}</a>` : `<span aria-current="page">${esc(c[1])}</span>`).join('<span aria-hidden="true">/</span>')}</nav>` : '';
      const rel = p.rel?.length ? `<section class="p8r"><h2>${W.rel}</h2><ul>${p.rel.map(s => `<li><a href="${path(l, s)}"><b>${esc(at[s].nav)}</b><span>${esc(at[s].sub || '')}</span></a></li>`).join('')}</ul></section>` : '';
      /* первый экран такой же, как на главной: заголовок поверх чёрной дыры, ниже окно с нахлёстом */
      const top = /<div class="top">(<h1>[^]*?<\/h1>)(?:<p class="ld">([^]*?)<\/p>)?(?:<p>([^]*?)<\/p>)?<\/div>/.exec(p.body);
      if (!top) throw new Error('Нет первого экрана: ' + here);
      let rest = p.body.replace(top[0], '');
      /* вступление статьи становится подзаголовком */
      if (!top[2]) rest = rest.replace(/^(<article>)\s*<p>([^]*?)<\/p>/, (m, a, t) => { top[2] = t; return a; });
      /* короткий предлог не остаётся в конце строки */
      if (l === 'ru') top[1] = top[1].replace(/(?<=[\s>])(в|во|и|на|из|к|с|о|об|для|по|за) /gi, '$1\u00a0');
      const more = `<nav class="p8m" aria-label="${W.menu}">${W.foot.map(c => `<div><h2>${c[0]}</h2><ul>${c[1].map(s => `<li>${link(s)}</li>`).join('')}</ul></div>`).join('')}</nav>`;
      const main = p.slug ? `<div data-raw><section class="h8 p8" id="h8"><canvas class="bh8" id="bh8" aria-hidden="true"></canvas><i class="fd8" aria-hidden="true"></i><div class="wrap h8t">${cr}${top[1]}${top[2] ? `<p class="lead">${top[2]}</p>` : ''}${top[3] ? `<div class="h7b">${top[3]}</div>` : ''}</div></section><div class="wrap p8b"><!--orb-->${rest}${rel}${more}</div><!--fin--></div>` : `<div class="wrap">${p.body}</div>`;
      let html = one(shell, /<html lang="en">/, `<html lang="${l}" data-pg="${l}/${p.slug}">`);
      html = one(html, /<title>[^<]*<\/title>/, `<base href="/"><title>${esc(p.title)}</title>`);
      html = one(html, /<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(p.desc)}">`);
      html = one(html, /<link rel="canonical"[^]*?(?=\n?<meta name="theme-color")/, `<link rel="canonical" href="${here}">${alt(url, p.slug)}${verify()}<meta property="og:type" content="website"><meta property="og:site_name" content="Feiluna"><meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(p.desc)}"><meta property="og:url" content="${here}"><meta property="og:image" content="${img}"><meta property="og:locale" content="${OG[l]}">${LANGS.filter(x => x !== l).map(x => `<meta property="og:locale:alternate" content="${OG[x]}">`).join('')}<meta name="twitter:card" content="summary_large_image"><script>${START}</script>`);
      html = html.replace(/<meta name="claude:search"[^>]*>\n?/, '');
      html = one(html, '</head>', ld(graph) + '</head>');
      html = one(html, '<main id="main"></main>', `<main id="main">${main}</main>`);
      /* текст виден сразу, без экрана загрузки. На главной он остаётся */
      if (p.slug) { html = one(html, '<body data-v="home">', '<body data-v="page" class="ov8">'); html = one(html, '<div id="boot" ', '<div id="boot" class="off" '); }
      const f = `/p${path(l, p.slug) === '/' ? '/index' : path(l, p.slug)}.html`;
      mkdirSync(dirname(to + f), { recursive: true }); writeFileSync(to + f, html);
      out.push({ l, s: p.slug, source: path(l, p.slug), destination: f, title: p.title, desc: p.desc, mod: p.mod });
    }
  }
  const slugs = [...new Set(out.map(x => x.s))], mod = Object.fromEntries(out.map(x => [x.s, x.mod || UPDATED]));
  writeFileSync(to + '/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${slugs.flatMap(s => LANGS.map(l => `<url><loc>${url}${path(l, s)}</loc><lastmod>${mod[s]}</lastmod>${LANGS.map(x => `<xhtml:link rel="alternate" hreflang="${x}" href="${url}${path(x, s)}"/>`).join('')}</url>`)).join('\n')}\n</urlset>\n`);
  writeFileSync(to + '/robots.txt', `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${url}/sitemap.xml\n`);
  return { pages: out, miss: [...D.miss] };
}
