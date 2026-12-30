import { existsSync, readFileSync } from 'node:fs';
/* адреса страниц для поиска составляет scripts/seo.mjs при сборке */
const list = new URL('./seo-pages.json', import.meta.url), PAGES = existsSync(list) ? JSON.parse(readFileSync(list, 'utf8')) : [];
const hf = new URL('./csp.json', import.meta.url), HASH = existsSync(hf) ? JSON.parse(readFileSync(hf, 'utf8')) : [];
const SITE = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
/* скрипты только свои. Стили в атрибутах сайт использует сам, поэтому для них 'unsafe-inline' */
const CSP = ["default-src 'self'", `script-src 'self' ${HASH.join(' ')}`, "script-src-attr 'none'", "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com", "font-src 'self' data: https://fonts.gstatic.com", "img-src 'self' data: blob: https://i.ytimg.com https://upload.wikimedia.org", "media-src 'self' data: blob: https://upload.wikimedia.org", "connect-src 'self'", "worker-src 'self' blob:", "frame-src 'self' https://www.youtube-nocookie.com", "form-action 'self'", "frame-ancestors 'none'", "object-src 'none'", "base-uri 'self'"].join('; ');
/* Сайт лежит в public/ (его кладёт scripts/copy-site.mjs), Next отвечает за /api */
export default {
  poweredByHeader: false,
  async headers() {
    return [{ source: '/:path*', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Content-Security-Policy', value: CSP },
      { key: 'X-Frame-Options', value: 'DENY' },
      { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
      { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
      /* Vercel по умолчанию разрешает читать файлы любому сайту, оставляем только свой */
      { key: 'Access-Control-Allow-Origin', value: SITE },
      { key: 'Vary', value: 'Origin' },
      { key: 'Permissions-Policy', value: 'camera=(), geolocation=(), microphone=(self)' },
    ] },
    /* у файлов с номером версии в адресе содержимое не меняется: браузер хранит их у себя и не переспрашивает.
       content.js зависит от ключей сервера, поэтому без этого правила */
    { source: '/:dir(js|css|data|audio|img|video)/:file((?!content\\.js).*)', has: [{ type: 'query', key: 'v' }], headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    /* одна страница, один адрес: служебные копии в поиск не идут */
    ...['/p/:path*', '/index.html', '/404.html', '/api/:path*'].map(source => ({ source, headers: [{ key: 'X-Robots-Tag', value: 'noindex' }] }))];
  },
  /* прямые адреса документов: их просит Google для входа */
  async redirects() {
    return ['privacy', 'terms', 'refund', 'cookies', 'support', 'pricing'].map(p => ({ source: '/' + p, destination: '/#' + p, permanent: false }));
  },
  async rewrites() {
    return { beforeFiles: [{ source: '/', destination: '/index.html' }, ...PAGES] };
  },
};
