/* Страница на каждый фильм: слова с пиньинем и переводом, полный текст, автор и лицензия.
   Всё берём из data/kino.json и data/kf/*.json, руками ничего не пишем */
import { FT, LT } from './seo-kino.mjs';
const P2 = { '只zhī': ['measure word', 'счётное слово', 'мөлшер сөз'], '只zhǐ': ['only', 'только', 'тек'], '长zhǎng': ['to grow', 'расти', 'өсу'], '过guo': ['experienced', 'уже бывало', 'болған іс'], '过guò': ['to pass', 'пройти', 'өту'], '种zhòng': ['to plant', 'сажать', 'отырғызу'] };
export const FILM_DAY = '2026-12-30';
export function filmPages({ D, L, esc, a, go, ext, tb, ul, head, add, cap, cut, slug, sp }) {
  const F = D.kino.f, S = D.kino.s, zh = s => `<span lang="zh-Hans">${esc(s)}</span>`, min = s => { const m = Math.floor(s / 60), x = String(Math.round(s % 60)).padStart(2, '0'); return `${m}:${x}`; };
  const ids = Object.keys(F), us = f => 'films/' + slug(F[f].t[1]), lv = f => Object.keys(S).filter(k => k.split('-')[0] === f).map(k => +k.split('-')[1]).sort();
  const nm = f => L(F[f].t[1], F[f].t[0], F[f].t[2]);
  const words = k => { const g = D.kf[k].g, m = new Map(); for (const r of S[k]) for (const w of r[3]) { const p = P2[w[0] + w[1]], x = g[w[0]], t = p ? L(...p) : x && L(x[1], x[0], x[2]); if (t && !m.has(w[0] + w[1])) m.set(w[0] + w[1], [w[0], w[1], t]); } return [...m.values()]; };
  const X = v => L(...v), S1 = (h, x) => `<section><h2>${h}</h2>${x}</section>`, lvl = k => 'chinese-films/hsk-' + k;
  for (const f of ids) if (!FT[f]) throw new Error('Нет текста к фильму ' + f);
  /* страницы по уровням: какие фильмы подходят, что в них звучит чаще всего */
  for (const k of [1, 2, 3, 4]) {
    const F1 = ids.filter(f => lv(f).includes(k)), n = F1.length, yt = D.kino.y.filter(y => y.l === k), m = new Map(), T = LT[k];
    for (const f of F1) for (const w of words(f + '-' + k)) { const q = w[0] + w[1], o = m.get(q) || [w, 0]; o[1]++; m.set(q, o); }
    const W = [...m.values()].filter(x => x[0][0].length > 1 || x[1] > 1).sort((p, q) => q[1] - p[1]).slice(0, 30), all = m.size;
    add({ slug: lvl(k), up: 'chinese-films', mod: FILM_DAY, nav: L(`Films for HSK ${k}`, `Фильмы для HSK ${k}`, `HSK ${k} фильмдері`), sub: L(`${n} films with every word`, `Фильмов со словами: ${n}`, `Сөздері бар фильм: ${n}`), img: `img/kino/${F1[0]}.jpg`,
      title: L(`Films and cartoons in Chinese for HSK ${k} | Feiluna`, `Фильмы и мультфильмы на китайском, HSK ${k} | Feiluna`, `HSK ${k} деңгейіне қытайша фильмдер | Feiluna`),
      desc: L(`${n} short films in Chinese for HSK ${k} with pinyin and the meaning of every word, ${all} words in all. Watch free without an account.`, `Короткие фильмы на китайском для HSK ${k}: ${n} штук, ${all} слов с пиньинем и переводом. Смотри бесплатно и без аккаунта.`, `HSK ${k} деңгейіне арналған ${n} қысқа қытайша фильм, пиньині мен аудармасы бар ${all} сөз. Тегін әрі аккаунтсыз көр.`),
      ld: (url, here) => ({ '@type': 'ItemList', name: L(`Films in Chinese for HSK ${k}`, `Фильмы на китайском для HSK ${k}`, `HSK ${k} қытайша фильмдері`), itemListElement: F1.map((f, i) => ({ '@type': 'ListItem', position: i + 1, name: nm(f), url: here.replace(/chinese-films.*$/, us(f)) })) }),
      body: head(L(`Films in Chinese for HSK ${k}`, `Фильмы на китайском для HSK ${k}`, `HSK ${k} деңгейіне қытайша фильмдер`), X(T[0]), `<p>${go('kino-' + F1[0] + '-' + k, L('Watch the first one', 'Смотреть первый', 'Біріншісін көру'))}</p>`)
        + S1(L('The films', 'Сами фильмы', 'Фильмдер'), tb([L('Film', 'Фильм', 'Фильм'), L('About', 'О чём', 'Не туралы'), L('Length', 'Длина', 'Ұзақтығы'), L('Words', 'Слов', 'Сөз')], F1.map(f => [a(us(f), esc(nm(f))), esc(L(F[f].d[1], F[f].d[0], F[f].d[2])), min(S[f + '-' + k].at(-1)[1]), words(f + '-' + k).length])))
        + S1(L('What the language is like', 'Какой там язык', 'Тілі қандай'), `<p>${X(T[1])}</p>`)
        + S1(L('How to watch at this level', 'Как смотреть на этом уровне', 'Бұл деңгейде қалай көру керек'), `<p>${X(T[2])}</p>`)
        + S1(L('Words you will hear most', 'Слова, которые звучат чаще всего', 'Ең жиі естілетін сөздер'), tb([L('Word', 'Слово', 'Сөз'), L('Pinyin', 'Пиньинь', 'Пиньинь'), L('Meaning', 'Перевод', 'Аудармасы'), L('In how many films', 'В скольких фильмах', 'Неше фильмде')], W.map(x => [zh(x[0][0]), esc(x[0][1]), esc(x[0][2]), x[1]])))
        + (yt.length ? S1(L('More on YouTube', 'Ещё на YouTube', 'YouTube-та тағы'), `<p>${L('These videos open inside Feiluna in the player of their own channel. Next to each one there are words on its topic.', 'Эти видео открываются внутри Feiluna в плеере своего канала. Рядом с каждым есть слова по теме.', 'Бұл бейнелер Feiluna ішінде өз арнасының ойнатқышында ашылады. Әрқайсысының қасында тақырып сөздері бар.')}</p>${ul(yt.slice(0, 14).map(y => `${esc(L(y.t[1], y.t[0], y.t[2]))}, ${zh(y.z || '')}`))}`) : '')
        + `<p class="sm">${L('Levels are our estimate.', 'Уровни это наша оценка.', 'Деңгей біздің бағамыз.')}</p>`,
      rel: [k > 1 ? lvl(k - 1) : 'hsk-words-1', k < 4 ? lvl(k + 1) : 'hsk-words-2', 'chinese-films', 'learn-chinese'] });
  }
  ids.forEach((f, i) => {
    const x = F[f], ks = lv(f), n = esc(nm(f)), W = Object.fromEntries(ks.map(k => [k, words(f + '-' + k)])), hs = ks.map(k => 'HSK ' + k).join(L(' and ', ' и ', ' және ')), all = Math.max(...ks.map(k => W[k].length)), t0 = nm(f);
    add({ slug: us(f), up: 'chinese-films', nav: t0, sub: hs, img: `img/kino/${f}.jpg`, mod: FILM_DAY,
      title: cap(L(`${t0}: a film in Chinese with pinyin`, `${t0}: фильм на китайском с пиньинем`, `${t0}: пиньинімен қытайша фильм`), L(`${t0}: film in Chinese`, `${t0}: фильм на китайском`, `${t0}: қытайша фильм`), t0) + ' | Feiluna',
      desc: cut(L(`Watch “${t0}” in Chinese for ${hs}. ${all} words with pinyin and meaning, and the full text line by line. Free, no sign-up.`, `Смотри «${t0}» на китайском, уровень ${hs}. Слова с пиньинем и переводом (${all}) и полный текст по строкам. Бесплатно, без регистрации.`, `«${t0}» фильмін қытайша көр, ${hs}. Пиньинь мен аудармасы бар ${all} сөз және толық мәтін. Тегін, тіркеусіз.`)),
      ld: (url, here) => ({ '@type': 'LearningResource', name: t0, inLanguage: 'zh-Hans', educationalLevel: hs, learningResourceType: 'Video with a word list', isAccessibleForFree: true, image: `${url}/img/kino/${f}.jpg`, url: here, isBasedOn: x.u, publisher: { '@id': url + '/#org' } }),
      body: head(L(`${n} in Chinese`, `«${n}» на китайском`, `«${n}» қытайша`), `${esc(L(x.d[1], x.d[0], x.d[2]))}. ${L(`Level ${hs}, every word explained.`, `Уровень ${hs}, у каждого слова есть перевод.`, `${hs} деңгейі, әр сөздің аудармасы бар.`)}`, `<p>${ks.map((k, j) => { const h = `kino-${f}-${k}`, t = L('Watch', 'Смотреть', 'Көру') + (ks.length > 1 ? `, HSK ${k}` : ''); return j ? `<a class="btn big s" href="/#${h}">${t}</a>` : go(h, t); }).join('')}</p>`)
        + `<a class="b1f f8p" href="/#kino-${f}-${ks[0]}" aria-label="${L('Watch', 'Смотреть', 'Көру')}: ${n}"><img src="/img/kino/${f}.jpg" alt="${n}" width="480" height="270"><i></i><span><b>${zh(x.z)}</b><small>${min(S[f + '-' + ks[0]].at(-1)[1])}</small></span></a>`
        + S1(L('The story', 'О чём история', 'Оқиға не туралы'), `<p>${X(FT[f][0])}</p>`)
        + S1(L('What you will learn', 'Чему научишься', 'Не үйренесің'), `<p>${X(FT[f][1])}</p><p>${ks.map(k => { const r = S[f + '-' + k], n = r.reduce((s, x) => s + x[3].length, 0); return L(`HSK ${k}: ${r.length} phrases, ${n} words spoken, ${W[k].length} different ones.`, `HSK ${k}: фраз ${r.length}, звучит слов ${n}, разных из них ${W[k].length}.`, `HSK ${k}: ${r.length} сөйлем, ${n} сөз айтылады, оның ${W[k].length} түрлісі.`); }).join(' ')}</p>`)
        + S1(L('How to watch', 'Как смотреть', 'Қалай көру керек'), `<p>${X(LT[ks[0]][2])}</p><p>${L('Point at a word in the subtitles or tap it: the film waits and the meaning appears above the word. After the film you get five words to save.', 'Наведи на слово в субтитрах или нажми на него: фильм подождёт, а перевод появится над словом. После фильма можно сохранить пять слов.', 'Субтитрдегі сөзге меңзе не бас: фильм күтеді, аудармасы сөздің үстінде шығады. Фильмнен кейін бес сөзді сақтауға болады.')}</p>`)
        + ks.map(k => `<section><h2>${L(`Words from the film${ks.length > 1 ? `, HSK ${k}` : ''}`, `Слова из фильма${ks.length > 1 ? `, HSK ${k}` : ''}`, `Фильмдегі сөздер${ks.length > 1 ? `, HSK ${k}` : ''}`)}</h2>${tb([L('Word', 'Слово', 'Сөз'), L('Pinyin', 'Пиньинь', 'Пиньинь'), L('Meaning', 'Перевод', 'Аудармасы')], W[k].map(w => [zh(w[0]), esc(w[1]), esc(w[2])]))}</section>`
          + `<section><h2>${L(`Full text${ks.length > 1 ? `, HSK ${k}` : ''}`, `Полный текст${ks.length > 1 ? `, HSK ${k}` : ''}`, `Толық мәтін${ks.length > 1 ? `, HSK ${k}` : ''}`)}</h2>${tb([L('In Chinese', 'По-китайски', 'Қытайша'), L('Pinyin', 'Пиньинь', 'Пиньинь'), L('Meaning', 'Перевод', 'Аудармасы')], S[f + '-' + k].map(r => [zh(r[3].map(w => w[0] + w[2]).join('')), esc(r[3].map(w => w[1]).join(' ')), esc(L(r[5], r[4], r[6]))]))}</section>`).join('')
        + `<p class="sm">${L('Film', 'Фильм', 'Фильм')}: ${ext(x.u, x.a)}, ${esc(x.l)}. ${L('Chinese text and voice by Feiluna. The level is our estimate.', 'Китайский текст и озвучка Feiluna. Уровень: наша оценка.', 'Қытайша мәтін мен дауыс Feiluna. Деңгей: біздің бағамыз.')}</p>`,
      rel: [us(ids[(i + 1) % ids.length]), us(ids[(i + 2) % ids.length]), lvl(Math.min(4, ks[0])), 'chinese-films'] });
  });
  return { us };
}
