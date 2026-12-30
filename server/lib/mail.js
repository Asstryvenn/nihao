import { need, SITE } from './env.js';
import { esc } from './http.js';
import { wordHtml, wordMail, wordText, wordTitle } from './slovo.js';

export const mailOn = () => !!(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
export async function send({ to, subject, html, text, key, headers }) {
  const r = await fetch((process.env.RESEND_URL || 'https://api.resend.com') + '/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${need('RESEND_API_KEY')}`, 'content-type': 'application/json', ...(key ? { 'idempotency-key': key } : {}) },
    body: JSON.stringify({ from: need('EMAIL_FROM'), to: [to], subject, html, text, ...(headers ? { headers } : {}) }),
  });
  if (!r.ok) throw new Error(`Resend ответил ${r.status}: ${(await r.text()).slice(0, 200)}`);
}

/* Письма на таблицах и со стилями прямо в тегах: иначе часть почтовых программ всё ломает.
   Без картинок шапка остаётся тёмной с названием, код виден всегда */
const F = "font-family:Geist,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;";
export const shell = (title, inner, foot, { lang = 'ru', pre = '' } = {}) => `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"><title>${title}</title></head>
<body style="margin:0;padding:0;background:#f7faff;${F}color:#0a0d15"><div style="display:none;max-height:0;overflow:hidden;opacity:0">${pre}${'&#8199;&#847; '.repeat(pre ? 60 : 0)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#f7faff"><tr><td align="center" style="padding:28px 12px 36px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:24px;border:1px solid #e3eaf8;border-collapse:separate;overflow:hidden">
<tr><td align="center" bgcolor="#05070e" style="background:#05070e;border-radius:23px 23px 0 0;font-size:0;line-height:0"><img src="${SITE()}/img/mail.jpg" width="520" alt="Feiluna" style="display:block;width:100%;height:auto;border:0;border-radius:23px 23px 0 0;color:#ffffff;${F}font-size:22px;line-height:90px;text-align:center"></td></tr>
<tr><td style="padding:32px 30px 32px"><h1 style="margin:0 0 10px;font-size:28px;line-height:1.12;font-weight:600;letter-spacing:-.04em">${title}</h1>${inner}</td></tr></table>
<p style="font-size:13px;line-height:1.5;color:#5b6780;max-width:440px;margin:20px auto 0">${foot}</p></td></tr></table></body></html>`;

/* письмо с кодом на языке сайта, по умолчанию английский */
const OTP = {
  en: { subject: c => `${c} is your Feiluna code`, code: 'Code', live: 'Works for 10 minutes. Never share it: we will not ask for it.', foot: 'Didn’t ask for a code? Ignore this email. Nobody can sign in without it.', why: { signup: ['Confirm your email', 'Enter this code on the site and your account is ready.'], login: ['Your sign-in code', 'Enter it on the site to sign in.'], sudo: ['Confirm it’s you', 'Enter this code on the site to confirm an important action. Not you? Change your password.'], reset: ['Reset your password', 'Enter this code on the site, then choose a new password.'] } },
  ru: { subject: c => `${c} это твой код Feiluna`, code: 'Код', live: 'Код работает 10 минут. Никому его не говори, мы его не спрашиваем.', foot: 'Не запрашивал код? Просто не отвечай на это письмо. Без кода никто не войдёт.', why: { signup: ['Подтверди почту', 'Введи этот код на сайте, и аккаунт готов.'], login: ['Код для входа', 'Введи его на сайте, чтобы войти.'], sudo: ['Подтверди, что это ты', 'Введи этот код на сайте, чтобы подтвердить важное действие. Если это не ты, смени пароль.'], reset: ['Новый пароль', 'Введи этот код на сайте, потом придумай новый пароль.'] } },
  kk: { subject: c => `${c} сенің Feiluna кодың`, code: 'Код', live: 'Код 10 минут жұмыс істейді. Оны ешкімге айтпа, біз сұрамаймыз.', foot: 'Код сұрамадың ба? Бұл хатқа жауап берме. Кодсыз ешкім кіре алмайды.', why: { signup: ['Поштаңды раста', 'Осы кодты сайтқа енгіз, аккаунтың дайын болады.'], login: ['Кіру коды', 'Кіру үшін оны сайтқа енгіз.'], sudo: ['Бұл сен екеніңді раста', 'Маңызды әрекетті растау үшін осы кодты сайтқа енгіз. Бұл сен болмасаң, құпиясөзді ауыстыр.'], reset: ['Жаңа құпиясөз', 'Осы кодты сайтқа енгізіп, жаңа құпиясөз ойлап тап.'] } },
};
export const LANGS = Object.keys(OTP);
export const otpMail = (code, purpose, lang = 'en') => {
  const o = OTP[lang] || OTP.en, [t, p] = o.why[purpose];
  return {
    subject: o.subject(code),
    text: `${t}\n\n${o.code}: ${code}\n${p}\n${o.live}`,
    /* код одной строкой: так его удобно скопировать, а телефон сам предложит вставить */
    html: shell(t, `<p style="margin:0 0 22px;font-size:17px;line-height:1.45;letter-spacing:-.02em;color:#37435a">${p}</p><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" bgcolor="#e8edff" style="background:#e8edff;border-radius:16px;padding:24px 8px;font-size:44px;line-height:1;font-weight:600;letter-spacing:.16em;text-indent:.16em;color:#3755ed;white-space:nowrap">${code}</td></tr></table><p style="margin:18px 0 0;font-size:14px;line-height:1.5;color:#5b6780">${o.live}</p>`, o.foot, { lang: OTP[lang] ? lang : 'en', pre: o.live }),
  };
};

/* отписка в один клик: ссылка подписана и работает без входа */
export const digestMail = (d, off, w) => (!d ? wordMail(w, off, shell) : {
  headers: { 'List-Unsubscribe': `<${off}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
  subject: d.items[0] ? `${d.items[0].name}: ${d.items[0].left}` : d.plan ? 'План на сегодня' : d.notes[0],
  text: `${d.text}${w ? '\n\n' + wordText(w) : ''}\n\nОтписаться: ${off}`,
  html: shell(d.items.length ? 'Ближайшие дедлайны' : d.plan ? 'План на сегодня' : 'Привет!',
    d.items.map(x => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #e3eaf8"><tr><td style="padding:14px 0"><a href="${esc(x.url)}" style="color:#0a0d15;text-decoration:none;font-weight:700;font-size:16px">${esc(x.name)}</a><br><span style="font-size:14px;color:#5b6780">${esc([x.category, x.date].filter(Boolean).join(', '))}</span>${x.missing.length ? `<br><span style="font-size:14px">Не хватает: ${esc(x.missing.join(', '))}</span>` : ''}</td><td align="right" style="padding:14px 0;white-space:nowrap;font-weight:700;font-size:15px;color:${x.days <= 3 ? '#c2362b' : x.hot ? '#b5610a' : '#3755ed'}">${esc(x.left)}</td></tr></table>`).join('')
    + (d.plan ? `<p style="margin:16px 0 0;padding:14px 16px;background:#f0f4ff;border-radius:10px;font-size:15px;line-height:1.5"><b>Сегодня:</b> ${esc(d.plan)}</p>` : '')
    + d.notes.map(x => `<p style="margin:16px 0 0;font-size:15px;line-height:1.5">${esc(x)}</p>`).join('')
    + (w ? `<p style="margin:26px 0 0;font-size:20px;font-weight:600;letter-spacing:-.03em">${wordTitle(w)}</p>${wordHtml(w)}` : '')
    + `<a href="${SITE()}/#${d.items.length ? 'saved' : 'dash'}" style="display:block;margin-top:20px;background:#3755ed;color:#fff;text-align:center;text-decoration:none;font-weight:600;border-radius:100px;padding:15px">${d.items.length ? 'Открыть мои вузы' : 'Открыть Feiluna'}</a>`,
    `Ты включил напоминания на Feiluna. <a href="${off}" style="color:#5b6780">Отписаться</a> или <a href="${SITE()}/#settings-notifications" style="color:#5b6780">настроить</a>.`),
});
