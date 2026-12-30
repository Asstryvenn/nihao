import { route, fail } from '@/lib/http.js';
import { patch, profile } from '@/lib/db.js';
import { open } from '@/lib/session.js';

/* Ссылка из письма. Сама по себе она ничего не меняет: почтовые программы открывают ссылки для проверки.
   Отписывает кнопка на странице или кнопка «Отписаться» в самой почте */
const who = req => { const o = open(new URL(req.url).searchParams.get('t')); return o?.k === 'unsub' ? o.uid : ''; };
const page = (h, p, b = '') => new Response(`<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>${h}</title></head><body style="margin:0;min-height:100vh;display:grid;place-content:center;justify-items:center;text-align:center;padding:24px;box-sizing:border-box;background:#F7FAFF;color:#0A0D15;font-family:Geist,-apple-system,Segoe UI,Roboto,Arial,sans-serif"><h1 style="font-size:36px;font-weight:500;letter-spacing:-.04em;margin:0 0 10px">${h}</h1><p style="margin:0 0 24px;font-size:17px;color:#4b5563">${p}</p>${b}<p style="margin:18px 0 0"><a href="/" style="color:#3755ED">Feiluna</a></p></body></html>`, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'referrer-policy': 'same-origin' } });

export const GET = route(async req => who(req)
  ? page('Отписаться от писем?', 'Коды для входа будут приходить как раньше.', '<form method="post"><button style="border:0;border-radius:100px;background:#3755ED;color:#fff;font-size:17px;font-weight:500;font-family:inherit;padding:17px 28px;cursor:pointer">Отписаться</button></form>')
  : page('Ссылка устарела', 'Письма можно выключить в настройках аккаунта.'));
export const POST = route(async req => {
  const id = who(req), p = id && (await profile(id));
  if (!p) return fail('Ссылка устарела', 400);
  const d = p.data || {}, set = d.set || {};
  await patch(id, { notify_email: false, data: { ...d, set: { ...set, n: { ...(set.n || {}), de: 0, le: 0, se: 0, we: 0 } } } });
  return page('Готово', 'Больше не пишем. Включить снова можно в настройках.');
});
