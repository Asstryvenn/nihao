/* ---------- разделы: пять больших, внутри полки, на полке похожие страницы ----------
 NAVG: [адрес, значок, [название], [зачем], главная кнопка [адрес, [текст]], полки [[название], [адреса]]]
 Меню слева показывает пять разделов и полки открытого. Похожие страницы переключаются вкладками сверху. */
const NAVG=[
 ['postup','building',['Admission','Поступление','Түсу'],['Find a university and a grant','Найти вуз и грант','ЖОО мен грант табу'],['podbor',['Check my chances','Проверить шансы','Мүмкіндікті тексеру']],
  [[['Universities','Вузы','ЖОО'],['vuzy','karta']],[0,['podbor']],[0,['granty']],[0,['profs']],[0,['professii']]]],
 ['ekz','cap',['CSCA exam','Экзамен CSCA','CSCA емтиханы'],['Learn the topics and practise','Выучить темы и натренироваться','Тақырыптарды үйреніп, жаттығу'],['kurs',['Continue learning','Продолжить учиться','Оқуды жалғастыру']],
  [[['Lessons','Уроки','Сабақтар'],['kurs','shagi','csca','zhivoi']],[['Practice','Практика','Жаттығу'],['bank','blitz','exams','score']],[['Reference','Справочник','Анықтамалық'],['terminy','grafy','opyty']]]],
 ['kit','han',['Chinese','Китайский','Қытай тілі'],['From first words to HSK','От первых слов до HSK','Алғашқы сөзден HSK-ға дейін'],['uroki',['Open lessons','Открыть уроки','Сабақтарды ашу']],
  [[['Lessons','Уроки','Сабақтар'],['uroki']],[['Words','Слова','Сөздер'],['hsk','slova','karty']],[['Cinema and dialogues','Кино и диалоги','Кино және диалог'],['kino','dialogi']],[['Tests','Проверка','Тексеру'],['hskp','uroven']]]],
 ['zayavka','doc',['My application','Моя заявка','Менің өтінімім'],['Get your papers ready','Собрать всё для подачи','Құжаттарды жинау'],['saved',['Open my list','Открыть мои вузы','Тізімімді ашу']],
  [[0,['saved']],[0,['esse']],[0,['dokumenty']],[0,['gaydy']],[0,['roditeli']]]],
 ['progress','chart',['Progress','Прогресс','Прогресс'],['See what to do next','Понять, что делать дальше','Әрі қарай не істеу керек'],['plan',['Open the plan','Открыть план','Жоспарды ашу']],
  [[0,['plan']],[0,['stats']],[['Mistakes','Ошибки','Қателер'],['review','marked']]]]];
/* одна строка о том, что внутри */
const NAVD={vuzy:['Costs, dates, requirements','Цены, сроки, требования','Баға, мерзім, талап'],karta:['See where each city is','Где какой город','Қай қала қайда'],podbor:['Our estimate from your grades','Наша оценка по твоим баллам','Бағаларың бойынша біздің болжам'],granty:['All deadlines in one line','Все сроки на одной ленте','Барлық мерзім бір жерде'],profs:['Find one by your topic','Найти по своей теме','Өз тақырыбың бойынша табу'],professii:['Choose what to study','Выбрать, на кого учиться','Кім болатыныңды таңдау'],
 kurs:['Short lessons in order','Короткие уроки по порядку','Қысқа сабақтар ретімен'],shagi:['From easy to hard, with hints','От лёгких к сложным, с подсказками','Оңайдан қиынға, кеңеспен'],csca:['Theory for every topic','Теория по каждой теме','Әр тақырыптың теориясы'],zhivoi:['A tutor explains out loud','Тьютор объясняет голосом','Тьютор дауыстап түсіндіреді'],bank:['All questions by topic','Все задачи по темам','Барлық есеп тақырыппен'],blitz:['Quick answers on time','Быстрые ответы на время','Уақытпен жылдам жауап'],exams:['Mocks and real papers','Пробники и реальные варианты','Сынақтар мен нағыз нұсқалар'],score:['Count your score','Посчитать свой балл','Балыңды есептеу'],terminy:['Exam words in Chinese','Слова экзамена на китайском','Емтихан сөздері қытайша'],grafy:['Move a formula, see the graph','Двигай формулу, смотри график','Формуланы өзгертіп, графикті көр'],opyty:['Physics and chemistry in motion','Физика и химия в движении','Физика мен химия қозғалыста'],
 uroki:['Photos, dialogues and texts','Фото, диалоги и тексты','Фото, диалог және мәтін'],hsk:['HSK lists and grammar','Списки HSK и грамматика','HSK тізімдері мен грамматика'],slova:['A photo and voice for each word','Фото и голос к словам','Сөзге фото мен дауыс'],karty:['Flip and remember','Переверни и вспомни','Аударып, есіңе түсір'],kino:['Cartoons with tappable words','Мультфильмы, где слова нажимаются','Сөздері басылатын мультфильмдер'],dialogi:['Speak in real situations','Говорить в жизненных ситуациях','Өмірлік жағдайда сөйлеу'],hskp:['Listening, reading, writing','Слух, чтение и письмо','Тыңдалым, оқылым, жазылым'],uroven:['Find out your HSK level','Узнать свой уровень HSK','HSK деңгейіңді білу'],
 saved:['Universities you saved','Вузы, которые ты сохранил','Сақтаған ЖОО-ларың'],esse:['Write and get a review','Написать и получить разбор','Жазып, талдау алу'],dokumenty:['A checklist for each paper','Список всего, что нужно','Керектің бәрі тізімде'],gaydy:['Grant, visa, money, first week','Грант, виза, деньги, первая неделя','Грант, виза, ақша, алғашқы апта'],roditeli:['A page to show at home','Страница, чтобы показать дома','Үйде көрсететін бет'],
 plan:['What to do each day','Что делать каждый день','Күн сайын не істеу керек'],stats:['Strong and weak topics','Сильные и слабые темы','Күшті және әлсіз тақырыптар'],review:['Solve again what went wrong','Решить заново то, что не вышло','Шықпағанын қайта шығару'],marked:['Questions you set aside','Задачи, которые ты отложил','Кейінге қалдырған есептер']};
/* внутренние страницы, которых нет в меню, тоже относятся к своему разделу */
const NAVS={vuzx:'vuzy',urok:'csca',test:'exams',vdorogu:'hsk',tutory:'hsk',film:'kino',pismo:'hsk',rech:'hsk',gayd:'gaydy'};
const nvS=k=>SECA.find(x=>x[0]===k),nvB=()=>NAVS[base]||base;
const nvG=k=>NAVG.find(g=>g[0]===k||g[5].some(s=>s[1].includes(k))),nvP=(g,k)=>g?.[5].find(s=>s[1].includes(k));
const nvL=s=>s[0]?L(...s[0]):secL(nvS(s[1][0])),nvN=s=>(s[1].includes('saved')?st.fav.length:0)+(s[1].includes('review')?errN():0);
const nvE=n=>n?`<em>${n}</em>`:'';
/* меню слева */
const sbGr=()=>NAVG.map(g=>`<a href="#${g[0]}" class="sbg" data-g="${g[0]}">${ic(g[1])}<span>${L(...g[2])}</span></a><div class="sbv" data-s="${g[0]}" hidden>${g[5].map(s=>`<a href="#${s[1][0]}" data-p="${s[1].join(' ')}"><span>${nvL(s)}</span>${nvE(nvN(s))}</a>`).join('')}</div>`).join('');
const sbNow=()=>{const t=$('#main .lnt'),c=t&&$('[aria-current]',t);if(c)t.scrollLeft=c.offsetLeft-t.offsetLeft-(t.clientWidth-c.offsetWidth)/2;const n=$('#sbr nav');if(!n)return;const k=nvB(),g=nvG(k);
 for(const a of $$('.sbg',n)){const on=g?.[0]===a.dataset.g;a.classList.toggle('on',on);on&&k===g[0]?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')}
 for(const d of $$('.sbv',n)){const on=g?.[0]===d.dataset.s,w=d.hidden;d.hidden=!on;if(on&&w&&!calm)$$('a',d).forEach((a,i)=>a.animate([{opacity:0,transform:'translateY(-6px)'},{opacity:1,transform:'none'}],{duration:240,delay:i*28,fill:'backwards',easing:'cubic-bezier(.23,1,.32,1)'}))}
 for(const a of $$('.sbv a',n))a.dataset.p.split(' ').includes(k)?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')};
/* строка над страницей: раздел и соседние страницы той же полки */
const lnvH=()=>{const g=isApp()&&nvG(base);if(!g||g[0]===base||gdBusy())return '';const s=nvP(g,base),m=s[1].length>1;
 return `<nav class="lnv" data-raw aria-label="${L(...g[2])}"><div class="wrap"><a class="lnb" href="#${g[0]}" aria-label="${L(...g[2])}">${ic('left')}<span>${L(...g[2])}</span></a>${m?`<div class="lnt">${s[1].map(k=>`<a href="#${k}"${k===base?' aria-current="page"':''}>${secL(nvS(k))}</a>`).join('')}</div>`:''}</div></nav>`};
/* строка раздела: значок, название, что внутри */
const nvR=k=>{const x=nvS(k),n=k==='saved'?st.fav.length:k==='review'?errN():0;return `<a class="nvr" href="#${k}">${ic(x[1])}<span><b>${secL(x)}${nvE(n)}</b><small>${L(...NAVD[k])}</small></span>${ic('right')}</a>`};
/* страница раздела */
const hubH=g=>{const one=g[5].filter(s=>s[1].length>1).length<2,all=a=>`<div class="nvl">${a.map(nvR).join('')}</div>`;
 return `<div class="pg" data-raw><div class="wrap">${pgH(L(...g[2]))}<section class="yh nvh"><span class="yhb">${ball('hi',96)}</span><div><h2>${L(...g[3])}</h2><a class="btn big" href="#${g[4][0]}">${L(...g[4][1])}</a></div></section>${one?all(g[5].flatMap(s=>s[1])):g[5].map(s=>`<section class="nvs"><h2>${nvL(s)}</h2>${all(s[1])}</section>`).join('')}</div></div>`};
for(const g of NAVG)V[g[0]]=()=>hubH(g);
/* карта всего сайта: на главной и в меню телефона */
const nvMap=()=>`<div class="nvm">${NAVG.map(g=>`<div class="nvg"><a class="nvt" href="#${g[0]}"><i>${ic(g[1])}</i><span><b>${L(...g[2])}</b><small>${L(...g[3])}</small></span>${ic('right')}</a><div class="nvc">${g[5].flatMap(s=>s[1]).map(k=>`<a href="#${k}">${secL(nvS(k))}${nvE(k==='saved'?st.fav.length:k==='review'?errN():0)}</a>`).join('')}</div></div>`).join('')}</div>`;
