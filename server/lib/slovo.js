import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { SITE } from './env.js';
import { esc } from './http.js';

/* Слово дня: одно слово HSK с примером. Файл собирает scripts/copy-site.mjs из данных сайта.
   Уровень на один выше того, что человек указал в профиле. Слово меняется каждый день и у всех с этим уровнем одинаковое */
const f = join(process.cwd(), 'slova.json');
let W = null;
const LG = ['en', 'ru', 'kk'], lg = l => (LG.includes(l) ? l : 'en');
export function wordOf(hsk, today, lang) {
  W ??= JSON.parse(readFileSync(f, 'utf8'));
  const a = W[Math.min(2, Math.max(0, +hsk || 0))], x = a[Math.floor(Date.parse(today + 'T00:00:00Z') / 864e5) % a.length], i = LG.indexOf(lg(lang));
  return { z: x[0], p: x[1], m: x[2][i], l: x[3], ez: x[4], ep: x[5], em: x[6][i], lang: lg(lang) };
}
const TX = {
  en: { h: 'Word of the day', b: 'Open Chinese on Feiluna', f: ['You asked for a word of the day on Feiluna.', 'Unsubscribe', 'settings', 'or change it in'] },
  ru: { h: 'Слово дня', b: 'Открыть китайский на Feiluna', f: ['Ты включил слово дня на Feiluna.', 'Отписаться', 'настройках', 'или изменить в'] },
  kk: { h: 'Күн сөзі', b: 'Feiluna-да қытай тілін ашу', f: ['Сен Feiluna-да күн сөзін қостың.', 'Жазылымнан шығу', 'баптауларда', 'немесе өзгерту:'] },
};
export const wordText = w => `${TX[w.lang].h}, HSK ${w.l}\n${w.z} ${w.p}: ${w.m}\n${w.ez}\n${w.ep}\n${w.em}`;
export const wordHtml = w => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:18px"><tr><td align="center" bgcolor="#e8edff" style="background:#e8edff;border-radius:16px;padding:24px 16px"><span lang="zh-Hans" style="font-size:52px;line-height:1.15;color:#0a0d15">${esc(w.z)}</span><br><span style="font-size:19px;line-height:1.5;color:#3755ed">${esc(w.p)}</span><br><span style="font-size:18px;line-height:1.4;color:#0a0d15">${esc(w.m)}</span></td></tr></table><p style="margin:18px 0 0;font-size:20px;line-height:1.4" lang="zh-Hans">${esc(w.ez)}</p><p style="margin:4px 0 0;font-size:15px;line-height:1.45;color:#5b6780">${esc(w.ep)}<br>${esc(w.em)}</p>`;
export const wordTitle = w => `${TX[w.lang].h}, HSK ${w.l}`;
/* письмо, в котором только слово дня: целиком на языке человека */
export const wordMail = (w, off, shell) => {
  const t = TX[w.lang];
  return {
    headers: { 'List-Unsubscribe': `<${off}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
    subject: `${w.z} ${w.p}: ${w.m}`,
    text: `${wordText(w)}\n\n${t.f[1]}: ${off}`,
    html: shell(wordTitle(w), wordHtml(w) + `<a href="${SITE()}/?l=${w.lang}&utm_source=mail#hsk" style="display:block;margin-top:22px;background:#3755ed;color:#fff;text-align:center;text-decoration:none;font-weight:600;border-radius:100px;padding:15px">${t.b}</a>`,
      `${t.f[0]} <a href="${off}" style="color:#5b6780">${t.f[1]}</a> ${t.f[3]} <a href="${SITE()}/#settings-notifications" style="color:#5b6780">${t.f[2]}</a>.`, { lang: w.lang, pre: w.ez }),
  };
};
