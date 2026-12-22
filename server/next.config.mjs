/* Сайт лежит в public/ (его кладёт scripts/copy-site.mjs), Next отвечает за /api */
export default {
  poweredByHeader: false,
  async rewrites() {
    return { beforeFiles: [{ source: '/', destination: '/index.html' }] };
  },
};
