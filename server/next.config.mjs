/* Сайт лежит в public/ (его кладёт scripts/copy-site.mjs), Next отвечает за /api */
export default {
  poweredByHeader: false,
  async headers() {
    return [{ source: '/:path*', headers: [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'Content-Security-Policy', value: "frame-ancestors 'self'; object-src 'none'; base-uri 'self'" },
      { key: 'Permissions-Policy', value: 'camera=(), geolocation=(), microphone=(self)' },
    ] }];
  },
  /* прямые адреса документов: их просит Google для входа */
  async redirects() {
    return ['privacy', 'terms', 'support'].map(p => ({ source: '/' + p, destination: '/#' + p, permanent: false }));
  },
  async rewrites() {
    return { beforeFiles: [{ source: '/', destination: '/index.html' }] };
  },
};
