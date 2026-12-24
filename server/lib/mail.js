import { need, SITE } from './env.js';
import { esc } from './http.js';

export const mailOn = () => !!(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
export async function send({ to, subject, html, text, key, headers }) {
  const r = await fetch((process.env.RESEND_URL || 'https://api.resend.com') + '/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${need('RESEND_API_KEY')}`, 'content-type': 'application/json', ...(key ? { 'idempotency-key': key } : {}) },
    body: JSON.stringify({ from: need('EMAIL_FROM'), to: [to], subject, html, text, ...(headers ? { headers } : {}) }),
  });
  if (!r.ok) throw new Error(`Resend ответил ${r.status}: ${(await r.text()).slice(0, 200)}`);
}

const shell = (title, inner, foot) => `<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light"></head>
<body style="margin:0;background:#f3f4f8;font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;color:#16161a">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#fff;border-radius:16px;border:1px solid #e6e7ee">
<tr><td style="padding:28px 32px 0"><span style="display:inline-block;background:#2b4bd0;color:#fff;font-weight:700;font-size:18px;line-height:34px;width:34px;text-align:center;border-radius:9px">F</span><span style="font-weight:700;font-size:20px;padding-left:10px">Feiluna</span></td></tr>
<tr><td style="padding:22px 32px 30px"><h1 style="margin:0 0 12px;font-size:24px;line-height:1.25">${title}</h1>${inner}</td></tr></table>
<p style="font-size:13px;line-height:1.5;color:#6b6b76;max-width:460px;margin:18px auto 0">${foot}</p></td></tr></table></body></html>`;

const WHY = { signup: ['Подтверди почту', 'Введи этот код на сайте, и аккаунт готов.'], login: ['Код для входа', 'Введи этот код на сайте, чтобы войти.'], sudo: ['Подтверди действие', 'Введи этот код на сайте, чтобы подтвердить важное действие. Если это не ты, смени пароль.'], reset: ['Новый пароль', 'Введи этот код на сайте, потом придумай новый пароль.'] };
export const otpMail = (code, purpose) => {
  const [t, p] = WHY[purpose];
  return {
    subject: `${code} это твой код Feiluna`,
    text: `${t}\n\nКод: ${code}\n${p}\nКод работает 10 минут. Никому его не говори.`,
    html: shell(t, `<p style="margin:0 0 20px;font-size:16px;line-height:1.55">${p}</p><div style="background:#eef1ff;border-radius:12px;padding:18px;text-align:center;font-size:36px;font-weight:700;letter-spacing:10px;color:#2b4bd0">${code}</div><p style="margin:20px 0 0;font-size:14px;line-height:1.5;color:#6b6b76">Код работает 10 минут. Никому его не говори, мы его не спрашиваем.</p>`, 'Не запрашивал код? Просто не отвечай на это письмо. Без кода никто не войдёт.'),
  };
};

/* отписка в один клик: ссылка подписана и работает без входа */
export const digestMail = (d, off) => ({
  headers: { 'List-Unsubscribe': `<${off}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
  subject: d.items[0] ? `${d.items[0].name}: ${d.items[0].left}` : d.plan ? 'План на сегодня' : d.notes[0],
  text: `${d.text}\n\nОтписаться: ${off}`,
  html: shell(d.items.length ? 'Ближайшие дедлайны' : d.plan ? 'План на сегодня' : 'Привет!',
    d.items.map(x => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #e6e7ee"><tr><td style="padding:14px 0"><a href="${esc(x.url)}" style="color:#16161a;text-decoration:none;font-weight:700;font-size:16px">${esc(x.name)}</a><br><span style="font-size:14px;color:#6b6b76">${esc([x.category, x.date].filter(Boolean).join(', '))}</span>${x.missing.length ? `<br><span style="font-size:14px">Не хватает: ${esc(x.missing.join(', '))}</span>` : ''}</td><td align="right" style="padding:14px 0;white-space:nowrap;font-weight:700;font-size:15px;color:${x.days <= 3 ? '#c2362b' : x.hot ? '#b5610a' : '#2b4bd0'}">${esc(x.left)}</td></tr></table>`).join('')
    + (d.plan ? `<p style="margin:16px 0 0;padding:14px 16px;background:#f3f4f8;border-radius:10px;font-size:15px;line-height:1.5"><b>Сегодня:</b> ${esc(d.plan)}</p>` : '')
    + d.notes.map(x => `<p style="margin:16px 0 0;font-size:15px;line-height:1.5">${esc(x)}</p>`).join('')
    + `<a href="${SITE()}/#${d.items.length ? 'saved' : 'dash'}" style="display:block;margin-top:20px;background:#171719;color:#fff;text-align:center;text-decoration:none;font-weight:700;border-radius:10px;padding:14px">${d.items.length ? 'Открыть мои вузы' : 'Открыть Feiluna'}</a>`,
    `Ты включил напоминания на Feiluna. <a href="${off}" style="color:#6b6b76">Отписаться</a> или <a href="${SITE()}/#settings-notifications" style="color:#6b6b76">настроить</a>.`),
});
