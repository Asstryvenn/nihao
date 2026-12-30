/* Страница на каждый фильм: слова с пиньинем и переводом, полный текст, автор и лицензия.
   Всё берём из data/kino.json и data/kf/*.json, руками ничего не пишем */
const P2 = { '只zhī': ['measure word', 'счётное слово', 'мөлшер сөз'], '只zhǐ': ['only', 'только', 'тек'], '长zhǎng': ['to grow', 'расти', 'өсу'], '过guo': ['experienced', 'уже бывало', 'болған іс'], '过guò': ['to pass', 'пройти', 'өту'], '种zhòng': ['to plant', 'сажать', 'отырғызу'] };
export const FILM_DAY = '2026-12-30';
export function filmPages({ D, L, esc, go, ext, tb, head, add, cap, cut, slug }) {
  const F = D.kino.f, S = D.kino.s, zh = s => `<span lang="zh-Hans">${esc(s)}</span>`, min = s => { const m = Math.floor(s / 60), x = String(Math.round(s % 60)).padStart(2, '0'); return `${m}:${x}`; };
  const ids = Object.keys(F), us = f => 'films/' + slug(F[f].t[1]), lv = f => Object.keys(S).filter(k => k.split('-')[0] === f).map(k => +k.split('-')[1]).sort();
  const nm = f => L(F[f].t[1], F[f].t[0], F[f].t[2]);
  const words = k => { const g = D.kf[k].g, m = new Map(); for (const r of S[k]) for (const w of r[3]) { const p = P2[w[0] + w[1]], x = g[w[0]], t = p ? L(...p) : x && L(x[1], x[0], x[2]); if (t && !m.has(w[0] + w[1])) m.set(w[0] + w[1], [w[0], w[1], t]); } return [...m.values()]; };
  ids.forEach((f, i) => {
    const x = F[f], ks = lv(f), n = esc(nm(f)), W = Object.fromEntries(ks.map(k => [k, words(f + '-' + k)])), hs = ks.map(k => 'HSK ' + k).join(L(' and ', ' и ', ' және ')), all = Math.max(...ks.map(k => W[k].length)), t0 = nm(f);
    add({ slug: us(f), up: 'chinese-films', nav: t0, sub: hs, img: `img/kino/${f}.jpg`, mod: FILM_DAY,
      title: cap(L(`${t0}: a film in Chinese with pinyin`, `${t0}: фильм на китайском с пиньинем`, `${t0}: пиньинімен қытайша фильм`), L(`${t0}: film in Chinese`, `${t0}: фильм на китайском`, `${t0}: қытайша фильм`), t0) + ' | Feiluna',
      desc: cut(L(`Watch “${t0}” in Chinese for ${hs}. ${all} words with pinyin and meaning, and the full text line by line. Free, no sign-up.`, `Смотри «${t0}» на китайском, уровень ${hs}. Слова с пиньинем и переводом (${all}) и полный текст по строкам. Бесплатно, без регистрации.`, `«${t0}» фильмін қытайша көр, ${hs}. Пиньинь мен аудармасы бар ${all} сөз және толық мәтін. Тегін, тіркеусіз.`)),
      ld: (url, here) => ({ '@type': 'LearningResource', name: t0, inLanguage: 'zh-Hans', educationalLevel: hs, learningResourceType: 'Video with a word list', isAccessibleForFree: true, image: `${url}/img/kino/${f}.jpg`, url: here, isBasedOn: x.u, publisher: { '@id': url + '/#org' } }),
      body: head(L(`${n} in Chinese`, `«${n}» на китайском`, `«${n}» қытайша`), `${esc(L(x.d[1], x.d[0], x.d[2]))}. ${L(`Level ${hs}, every word explained.`, `Уровень ${hs}, у каждого слова есть перевод.`, `${hs} деңгейі, әр сөздің аудармасы бар.`)}`, `<p>${ks.map((k, j) => { const h = `kino-${f}-${k}`, t = L('Watch', 'Смотреть', 'Көру') + (ks.length > 1 ? `, HSK ${k}` : ''); return j ? `<a class="btn big s" href="/#${h}">${t}</a>` : go(h, t); }).join('')}</p>`)
        + `<a class="b1f f8p" href="/#kino-${f}-${ks[0]}" aria-label="${L('Watch', 'Смотреть', 'Көру')}: ${n}"><img src="/img/kino/${f}.jpg" alt="${n}" width="480" height="270"><i></i><span><b>${zh(x.z)}</b><small>${min(S[f + '-' + ks[0]].at(-1)[1])}</small></span></a>`
        + ks.map(k => `<section><h2>${L(`Words from the film${ks.length > 1 ? `, HSK ${k}` : ''}`, `Слова из фильма${ks.length > 1 ? `, HSK ${k}` : ''}`, `Фильмдегі сөздер${ks.length > 1 ? `, HSK ${k}` : ''}`)}</h2>${tb([L('Word', 'Слово', 'Сөз'), L('Pinyin', 'Пиньинь', 'Пиньинь'), L('Meaning', 'Перевод', 'Аудармасы')], W[k].map(w => [zh(w[0]), esc(w[1]), esc(w[2])]))}</section>`
          + `<section><h2>${L(`Full text${ks.length > 1 ? `, HSK ${k}` : ''}`, `Полный текст${ks.length > 1 ? `, HSK ${k}` : ''}`, `Толық мәтін${ks.length > 1 ? `, HSK ${k}` : ''}`)}</h2>${tb([L('In Chinese', 'По-китайски', 'Қытайша'), L('Pinyin', 'Пиньинь', 'Пиньинь'), L('Meaning', 'Перевод', 'Аудармасы')], S[f + '-' + k].map(r => [zh(r[3].map(w => w[0] + w[2]).join('')), esc(r[3].map(w => w[1]).join(' ')), esc(L(r[5], r[4], r[6]))]))}</section>`).join('')
        + `<p class="sm">${L('Film', 'Фильм', 'Фильм')}: ${ext(x.u, x.a)}, ${esc(x.l)}. ${L('Chinese text and voice by Feiluna. The level is our estimate.', 'Китайский текст и озвучка Feiluna. Уровень: наша оценка.', 'Қытайша мәтін мен дауыс Feiluna. Деңгей: біздің бағамыз.')}</p>`,
      rel: [us(ids[(i + 1) % ids.length]), us(ids[(i + 2) % ids.length]), 'chinese-films', 'hsk-words-' + Math.min(2, ks[0])] });
  });
  return { us };
}
