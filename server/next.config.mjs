import { existsSync, readFileSync } from 'node:fs';
/* адреса страниц для поиска составляет scripts/seo.mjs при сборке */
const list = new URL('./seo-pages.json', import.meta.url), PAGES = existsSync(list) ? JSON.parse(readFileSync(list, 'utf8')) : [];
/* Сайт лежит в public/ (его кладёт scripts/copy-site.mjs), Next отвечает за /api */
export default {
  poweredByHeader: false,
  async headers() {
    return [{ source: '/:path*', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Content-Security-Policy', value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'" },
      { key: 'Permissions-Policy', value: 'camera=(), geolocation=(), microphone=(self)' },
    ] },
    /* одна страница, один адрес: служебные копии в поиск не идут */
    ...['/p/:path*', '/index.html', '/404.html', '/api/:path*'].map(source => ({ source, headers: [{ key: 'X-Robots-Tag', value: 'noindex' }] }))];
  },
  /* прямые адреса документов: их просит Google для входа */
  async redirects() {
    return ['privacy', 'terms', 'support'].map(p => ({ source: '/' + p, destination: '/#' + p, permanent: false }));
  },
  async rewrites() {
    return { beforeFiles: [{ source: '/', destination: '/index.html' }, ...PAGES] };
  },
};
