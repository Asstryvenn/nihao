export const need = k => {
  const v = process.env[k];
  if (!v) throw new Error(`Не задана переменная ${k}`);
  return v;
};
export const SITE = () => (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
