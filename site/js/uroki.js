/* ---------- уроки HSK по навыкам: слова на фото, диалоги, чтение, письмо ----------
 Тексты: data/uroki.json, фото и авторы: data/foto.json. Фраза хранится как «你好=nǐ hǎo/我=wǒ/。».
 Уроки встроены в путь (kurs.js) и открыты без замков на странице #uroki. */
let UR=null,FT=null,urN=0;
const urLoad=()=>UR?Promise.resolve():Promise.all([dj('uroki'),dj('foto')]).then(([a,b])=>{FT=b;UR=a;kqM={}});
const urT=(a,i=0)=>a[i+(st.lang==='en'?0:st.lang==='ru'?1:2)];/* i: где стоит английский */
const urZ=t=>t.split('/').map(x=>x.split('=')[0]).join('');
const urK=t=>t.split('/').filter(x=>x.includes('=')).map(x=>x.split('='));
const urGl=w=>{const x=UR.x[w];if(x)return [x[0],urT(x,1)];const y=WM.get(w);return y?[y[1],kqG(y)]:null};
/* пиньинь над словами: включён на первых двух уровнях, дальше по кнопке */
const urPy=l=>st.sn.py==null?l<3:!!st.sn.py;
const urH=t=>t.split('/').map(x=>{const [z,p]=x.split('=');return p?`<ruby data-do="urw:${esc(z)}">${esc(z)}<rt>${esc(p)}</rt></ruby>`:esc(z)}).join('');
const urImg=(id,d='w',a='')=>`<img src="img/${d}/${id}.webp" alt="${esc(a)}" loading="lazy">`;
const urCr=id=>{const c=FT.c[id];return c?`<a class="urcr" href="${esc(c[2])}" target="_blank" rel="noopener">${L('Photo','Фото','Фото')}: ${esc(c[0])}, ${esc(c[1])}</a>`:''};
const URS=()=>[['v','img',L('Pictures','Картинки','Суреттер'),L('Learn words from photos','Слова по фотографиям','Сөздерді фотомен үйрен')],['d','say',L('Dialogue','Диалог','Диалог'),L('Listen, reply, say it aloud','Слушай, отвечай, говори вслух','Тыңда, жауап бер, дауыстап айт')],['r','book',L('Reading','Чтение','Оқылым'),L('A short text and questions','Короткий текст и вопросы','Қысқа мәтін мен сұрақтар')],['e','pen',L('Writing','Письмо','Жазылым'),L('Describe a photo or write a short essay','Опиши фото или напиши мини-эссе','Фотоны сипатта не шағын эссе жаз')]];
Object.assign(I,{img:'<rect x="3.500" y="5" width="17" height="14" rx="3"/><circle cx="8.700" cy="10" r="1.500"/><path d="m4.500 17 4.700-4 3 2.500 3.300-3.500 4.500 4.500"/>'});
const urWds=(l,k)=>[...new Set(k)].filter(w=>FT.w[w]&&WM.has(w)).map(w=>WM.get(w));
/* слова с фото одного уровня по порядку пути, урок по шесть */
const urPk=l=>{const m='ur'+l;if(kqM[m])return kqM[m];const a=l<3?urWds(l,KD[l].flatMap(u=>u[1].flat())):urWds(l,Object.keys(FT.w)).filter(w=>w[4]===l),r=[];for(let i=0;i<a.length;i+=6)r.push(a.slice(i,i+6));if(r.length>1&&r.at(-1).length<4){const x=r.pop();r.at(-1).push(...x)}return kqM[m]=r};
const urNm=key=>{const [l,i]=key.split(':').map(Number);return l<3?L(...KD[l][i][0]):UR[key].n?urT(UR[key].n):''};
const urNode=(key,k)=>{const x=URS().find(s=>s[0]===k),l=+key[0];return {id:`u${key}:${k}`,k,key,l,nw:1,ic:x[1],t:x[2],ds:k==='e'?urT(UR[key].w.p):x[3],nm:urNm(key)}};
const urPN=(l,i,ws=urPk(l)[i])=>({id:`up${l}:${ws[0][0]}`,k:'v',ws,l,nw:1,ic:'img',t:L('Pictures','Картинки','Суреттер'),ds:ws.map(w=>w[0]).join('  '),nm:ws.slice(0,3).map(w=>w[0]).join(' ')});
/* какие уроки по навыкам добавить в раздел пути */
function urAdd(l,u,n,ns,ls){if(!UR)return;const v=urWds(l,ls.flat().map(w=>w[0]));if(v.length>3)ns.splice(1,0,{...urPN(l,0,v.slice(0,8)),id:`u${l}:${u}:v`});
 const m=Object.keys(UR).filter(k=>k.startsWith(l+':')).length;for(let i=0;i<m;i++)if((l<3?i:Math.floor(i*n/m))===u)for(const k of ['d','r','e'])ns.push(urNode(l+':'+i,k))}

/* ---------- сборка ---------- */
const urB=(x,i)=>`<div class="urb ${x[0]==='B'?'me':''}" data-i="${i}"><button data-do="say:${esc(urZ(x[1]))}" aria-label="${L('Listen','Послушать','Тыңдау')}">${ic('say')}</button><div><p class="zh1">${urH(x[1])}</p><small>${esc(urT(x,2))}</small></div></div>`;
const urSw=l=>`<div class="ursw"><button class="tl" data-do="urpl">${ic('play')}${L('Play all','Слушать всё','Бәрін тыңдау')}</button><button class="tl" data-do="urpy" aria-pressed="${urPy(l)}">${L('Pinyin','Пиньинь','Пиньинь')}</button><button class="tl" data-do="urtr" aria-pressed="${!!st.sn.urt}">${L('Translation','Перевод','Аударма')}</button></div>`;
const urCl=l=>`urx ${urPy(l)?'':'nopy'} ${st.sn.urt?'':'notr'}`;
const urTok=t=>urK(t).map(x=>x[0]),urBd=(t,tr,x={})=>{const k=urTok(t);return k.length<3||k.length>10?null:{ty:'build',ask:L('Build the sentence','Собери предложение','Сөйлем құра'),q:tr?`<span class="kqt">${esc(tr)}</span>`:'',tok:k,sol:urZ(t),zh:1,aft:urZ(t),...x}};
/* пропуск: слово из фразы, неверные варианты того же уровня и другой длины смысла */
const urGap=(t,tr,l)=>{const c=shuf(urK(t).map(x=>x[0]).filter(w=>WM.has(w)&&w.length>1&&urZ(t).split(w).length===2));for(const w of c){const g=kqG(WM.get(w)),bad=shuf(kqW(Math.min(4,l))).filter(x=>x[0]!==w&&x[0].length===w.length&&!urZ(t).includes(x[0])&&kqG(x)!==g).map(x=>x[0]);const q=kqPk(L('Fill the gap','Заполни пропуск','Бос орынды толтыр'),`${kqZ(urZ(t).replace(w,'＿＿'))}<span class="mute">${esc(tr)}</span>`,w,bad,{zh:1,aft:urZ(t)});if(q)return q}return null};
const urEar=(t,tr,bad)=>kqPk(L('What did you hear?','Что ты услышал?','Не естідің?'),'',esc(tr),bad.map(esc),{say:urZ(t),ear:1,rt:`${kqZ(urZ(t))}<br>${esc(tr)}`});
function urPics(n){const ws=shuf(n.ws),P=[...n.ws,...shuf(urWds(n.l,Object.keys(FT.w))).filter(w=>!n.ws.includes(w))],o=[],ok=x=>x&&o.push(x),im=w=>`<span class="urp">${urImg(FT.w[w[0]])}</span>`,
  far=w=>P.filter(x=>x!==w&&kqG(x)!==kqG(w)&&FT.w[x[0]]!==FT.w[w[0]]),
  card=w=>({ty:'card',ask:L('Look and listen','Смотри и слушай','Қара да тыңда'),say:w[0],h:`<div class="urph">${urImg(FT.w[w[0]])}</div><p class="kqzh zh1">${esc(w[0])}</p><p class="kqpy">${toned(w[1])}</p><p class="kqmn">${esc(kqG(w))}</p>${urCr(FT.w[w[0]])}`}),
  find=w=>kqPk(L('Find the picture','Найди картинку','Суретті тап'),kqZ(w[0],'xl'),im(w),shuf(far(w)).map(im),{w,say:w[0],im:1,rt:esc(w[0])}),
  hear=w=>kqPk(L('Which picture do you hear?','Какую картинку назвали?','Қай суретті айтты?'),'',im(w),shuf(far(w)).map(im),{w,say:w[0],im:1,ear:1,rt:esc(w[0])}),
  name=w=>kqPk(L('What is it in Chinese?','Как это по-китайски?','Бұл қытайша қалай?'),`<div class="urph">${urImg(FT.w[w[0]])}</div>`,w[0],shuf(far(w)).map(x=>x[0]),{w,zh:1,aft:w[0]}),
  type=w=>({ty:'type',ask:L('Type it in pinyin, no tones','Напиши пиньинем без тонов','Пиньиньмен, тонсыз жаз'),q:`<div class="urph">${urImg(FT.w[w[0]])}</div>`,ok:v=>kqP(v)===kqP(w[1])||v.trim()===w[0],ans:`${esc(w[0])} ${esc(w[1])}`,w,say:w[0],ear:2});
 for(let i=0;i<ws.length;i+=2){const p=ws.slice(i,i+2);p.forEach(w=>ok(card(w)));ok(find(p[0]));if(p[1])ok(hear(p[1]));if(i)ok(name(ws[i-1]))}
 shuf(ws).slice(0,3).forEach(w=>ok(name(w)));ok(type(P1(ws)));ok({ty:'pair',ask:L('Match the photo and the word','Соедини фото и слово','Фото мен сөзді сәйкестендір'),im:1,p:shuf(ws).slice(0,4).map(w=>[im(w),kqZ(w[0]),w[0]])});
 shuf(ws).slice(0,2).forEach(w=>ok({ty:'speak',z:w[0]+'='+w[1],tr:kqG(w),img:FT.w[w[0]]}));return o}
function urDlg(n){const d=UR[n.key].d,l=n.l,o=[],ok=x=>x&&o.push(x),oth=shuf(Object.keys(UR).filter(k=>k[0]==l&&k!==n.key&&k!=='x').flatMap(k=>UR[k].d));
 ok({ty:'card',ask:L('Listen to the dialogue','Послушай диалог','Диалогты тыңда'),h:()=>`${urSw(l)}<div class="${urCl(l)} urd">${d.map(urB).join('')}</div>`});
 const at=shuf(d.map((_,i)=>i));at.slice(0,2).forEach(i=>ok(urEar(d[i][1],urT(d[i],2),[...shuf(d.filter(x=>x!==d[i])),...oth].map(x=>urT(x,2)))));
 const rp=shuf(d.map((_,i)=>i).filter(i=>d[i+1]&&d[i][0]!==d[i+1][0])).slice(0,2);
 rp.forEach(i=>ok(kqPk(L('Choose the reply','Выбери ответ','Жауапты таңда'),`<div class="urx ${urPy(l)?'':'nopy'}">${urB(d[i],i)}</div>`,urZ(d[i+1][1]),oth.map(x=>urZ(x[1])).filter(z=>z!==urZ(d[i+1][1])),{zh:1,wd:1,aft:urZ(d[i+1][1])},2)));
 at.map(i=>urBd(d[i][1],urT(d[i],2))).filter(Boolean).slice(0,2).forEach(ok);at.map(i=>urGap(d[i][1],urT(d[i],2),l)).filter(Boolean).slice(0,2).forEach(ok);
 const me=P1(['A','B']);d.filter(x=>x[0]===me).slice(0,3).forEach(x=>{const p=d[d.indexOf(x)-1];ok({ty:'speak',z:x[1],tr:urT(x,2),p:p&&p[0]!==me?p:null})});return o}
function urRead(n){const u=UR[n.key],l=n.l,o=[],ok=x=>x&&o.push(x),tx=()=>`<div class="${urCl(l)} urtx">${u.t.map(x=>`<p class="zh1" data-z="${esc(urZ(x[0]))}">${urH(x[0])}<small>${esc(urT(x,1))}</small></p>`).join('')}</div>`;
 ok({ty:'card',ask:L('Read the text. Tap a word to see its meaning','Прочитай текст. Нажми на слово, чтобы увидеть смысл','Мәтінді оқы. Мағынасын көру үшін сөзді бас'),h:()=>urSw(l)+tx()});
 u.q.forEach(([z,v])=>ok({ty:'pick',ask:L('True or false?','Верно или нет?','Дұрыс па?'),q:()=>`<details class="urdt" ${l<3?'open':''}><summary>${L('Text','Текст','Мәтін')}${ic('down')}</summary>${tx()}</details><p class="zh1 urs">${esc(urZ(z))}</p>`,o:[L('True','Верно','Дұрыс'),L('False','Неверно','Бұрыс')],a:v?0:1}));
 const at=shuf(u.t);at.map(x=>urGap(x[0],urT(x,1),l)).filter(Boolean).slice(0,2).forEach(ok);ok(urEar(at[0][0],urT(at[0],1),shuf(u.t.filter(x=>x!==at[0])).map(x=>urT(x,1))));at.map(x=>urBd(x[0],urT(x,1))).filter(Boolean).slice(0,2).forEach(ok);
 ok({ty:'card',ask:L('Now retell it aloud in your own words','Теперь перескажи вслух своими словами','Енді өз сөзіңмен дауыстап айтып бер'),h:()=>`<p class="kqtx">${L('Use these words','Опирайся на эти слова','Осы сөздерге сүйен')}</p><div class="urch">${urKey(u.t.map(x=>x[0]),l).map(w=>`<button data-do="say:${esc(w)}"><b class="zh1">${esc(w)}</b><small>${esc(urGl(w)?.[1]||'')}</small></button>`).join('')}</div>`});return o}
/* опорные слова: самые длинные и редкие слова текста */
const urKey=(a,l)=>[...new Set(a.flatMap(urTok))].filter(w=>w.length>1&&urGl(w)).sort((x,y)=>(WM.get(y)?.[4]||0)-(WM.get(x)?.[4]||0)).slice(0,8);
const URM=[0,10,25,45,70],urHz=s=>(s.match(/[\u4e00-\u9fff]/g)||[]).length,urW=()=>st.sn.wt||(st.sn.wt={});
function urWrite(n){const w=UR[n.key].w,l=n.l,f=w.f&&FT.s[w.f],ph=f?`<div class="urph big">${urImg(f,'sc')}</div>`:'',o=[],S=w.s[0].split(/(?<=[。！？])\/?/).filter(x=>x.includes('='));
 o.push({ty:'card',ask:f?L('Look at the photo','Посмотри на фото','Фотоға қара'):L('Your topic','Твоя тема','Сенің тақырыбың'),h:`${ph}<h2>${esc(urT(w.p))}</h2><ul class="urpl">${w.l.map(x=>`<li>${esc(urT(x))}</li>`).join('')}</ul>${f?urCr(f):''}`});
 o.push({ty:'card',ask:L('Words that will help','Слова, которые помогут','Көмектесетін сөздер'),h:`<div class="urch">${w.h.map(x=>`<button data-do="say:${esc(x)}"><b class="zh1">${esc(x)}</b><small>${esc(urHl(x))}</small></button>`).join('')}</div>`});
 shuf(S).map(t=>urBd(t,'',{ask:L('Listen and build the sentence','Послушай и собери предложение','Тыңда да, сөйлем құра'),say:urZ(t),ear:1})).filter(Boolean).slice(0,2).forEach(x=>o.push(x));
 o.push({ty:'write',n,f,w,l,min:URM[l]});
 o.push({ty:'card',ask:L('Compare with a sample','Сравни с образцом','Үлгімен салыстыр'),h:()=>`<div class="urcm"><b>${L('Your text','Твой текст','Сенің мәтінің')}</b><p class="zh1">${esc(urW()[n.id]?.t||'')}</p></div><div class="urcm ${urCl(l)} notr"><b>${L('Sample','Образец','Үлгі')}</b>${kqSpk(urZ(w.s[0]))}<p class="zh1">${urH(w.s[0])}</p><details><summary>${L('Translation','Перевод','Аударма')}${ic('down')}</summary><p>${esc(urT(w.s,1))}</p></details></div><div class="urck"><b>${L('Check yourself','Проверь себя','Өзіңді тексер')}</b>${w.l.map(x=>`<label><input type="checkbox"><span>${esc(urT(x))}</span></label>`).join('')}</div>${aiSrv()?`<button class="tl" data-do="urai:${n.id}">${ic('spark')}${L('Ask Feiluna AI to check it','Проверить с Feiluna AI','Feiluna AI-мен тексеру')}</button>`:''}`});return o}
/* подсказки к письму: составные слова вроде 吃饭 собираем из частей */
const urHl=x=>{const g=urGl(x);if(g)return g[1];const o=[];let i=0;while(i<x.length){let k=x.length-i;while(k>1&&!urGl(x.substr(i,k)))k--;const y=urGl(x.substr(i,k));if(y)o.push(y[1]);i+=k}return o.join(' + ')};
const urMake=n=>n.k==='v'?urPics(n):n.k==='d'?urDlg(n):n.k==='r'?urRead(n):urWrite(n);

/* ---------- два новых вида заданий: сказать вслух и написать ---------- */
const URF={speak:1,write:1,steps:1,anim:1};
function urDraw(q){
 if(q.ty==='speak'){const z=urZ(q.z),r=q.r;return `<p class="kqas">${micOff?L('Say it aloud after the voice','Повтори вслух за голосом','Дауыстың артынан қайтала'):L('Say it','Скажи это','Мұны айт')}</p>${q.img?`<div class="urph">${urImg(q.img)}</div>`:''}${q.p?`<div class="urx nopy">${urB(q.p,0)}</div>`:''}<div class="kqqb urx"><p class="zh1 urs">${r?(()=>{let k=0;return [...z].map(c=>/[\u4e00-\u9fff\w]/.test(c)?`<i class="${r.ok[k++]?'g':'b'}">${c}</i>`:esc(c)).join('')})():urH(q.z)}</p><span class="mute">${esc(q.tr)}</span>${kqSpk(z)}</div>${micOff?'':`<button class="btn s urmc ${q.on?'rec':''}" data-do="urmic">${ic('mic')}${q.on?L('Listening','Слушаю','Тыңдап тұрмын'):r?L('Try again','Ещё раз','Тағы бір рет'):L('Speak','Говорить','Сөйлеу')}</button>`}${r?`<p class="uracc"><b>${r.p}%</b> ${r.p>=85?L('Clear, people will understand you','Чётко, тебя поймут','Анық, сені түсінеді'):r.p>=60?L('Almost. Repeat the red parts','Почти. Повтори красное','Жақсы қалды. Қызылын қайтала'):L('Listen slowly and try once more','Послушай медленно и попробуй ещё','Баяу тыңдап, тағы байқа')}</p>`:''}`}
 if(q.ty==='steps')return shDraw(q);
 if(q.ty==='anim')return `<div class="kqan2">${anH(q.an)}</div>`;
 const t=urW()[q.n.id]?.t||'';return `<p class="kqas">${q.f?L('Describe the photo in Chinese','Опиши фото по-китайски','Фотоны қытайша сипатта'):esc(urT(q.w.p))}</p>${q.f?`<div class="urph big">${urImg(q.f,'sc')}</div>`:''}<ul class="urpl">${q.w.l.map(x=>`<li>${esc(urT(x))}</li>`).join('')}</ul><textarea class="in zh1" id="urta" rows="4" lang="zh-CN" maxlength="600" aria-label="${L('Your text','Твой текст','Сенің мәтінің')}" placeholder="${L('Type in Chinese or tap the words below','Пиши по-китайски или нажимай слова ниже','Қытайша жаз немесе төмендегі сөздерді бас')}">${esc(t)}</textarea><div class="urst" id="urst"></div><div class="urwb" id="urwb">${q.w.h.map(x=>`<button class="zh1" data-do="urin:${esc(x)}">${esc(x)}</button>`).join('')}</div><details class="urdt"><summary>${L('No Chinese keyboard? More words','Нет китайской клавиатуры? Ещё слова','Қытай пернетақтасы жоқ па? Тағы сөздер')}${ic('down')}</summary><div class="urwb">${['，','。','？','！',...urBk(q)].map(x=>`<button class="zh1" data-do="urin:${esc(x)}">${esc(x)}</button>`).join('')}<button data-do="urdel" aria-label="${L('Delete','Стереть','Өшіру')}">${ic('left')}</button></div></details>`}
const urBk=q=>{const u=UR[q.n.key],a=[...u.d.map(x=>x[1]),...u.t.map(x=>x[0]),q.w.s[0]].flatMap(urTok);return ['我','你','他','她','是','有','在','的','很','也','不','和',...a].filter((x,i,b)=>b.indexOf(x)===i&&!q.w.h.includes(x)).slice(0,64)};
/* честная проверка на месте: только объём и использованные слова */
const urSt=()=>{const q=kqR?.q[kqR.i],t=$('#urta');if(!t||q?.ty!=='write')return;const v=t.value,n=urHz(v),u=q.w.h.filter(x=>v.includes(x));$('#urst').innerHTML=`<span class="${n>=q.min?'ok':''}">${Math.min(n,999)} / ${q.min} ${L('characters','иероглифов','иероглиф')}</span><span>${L('Words used','Слов использовано','Қолданылған сөз')}: ${u.length} / ${q.w.h.length}</span>`;$$('#urwb button').forEach(b=>b.classList.toggle('on',u.includes(b.textContent)));const k=$('#kqk');if(k)k.disabled=n<q.min;urW()[q.n.id]={t:v,d:day()};clearTimeout(urSt.t);urSt.t=setTimeout(save,400)};
const urFoot=q=>q.ty==='write'?kqBtn(L('Done','Готово','Дайын'),0):q.ty==='steps'?shFoot(q):kqBtn(L('Continue','Дальше','Әрі қарай'));
const urOn=q=>{if(q.ty==='anim')anOn();if(q.ty==='write')urSt();if(q.ty==='speak'&&!q.r)try{say(urZ(q.z))}catch(e){}};
document.addEventListener('input',e=>{if(e.target.id==='urta')urSt()});
const urRe=()=>{const r=kqR;if(!r)return;const q=r.q[r.i];$('#kqb').innerHTML=urDraw(q)};
/* диалог или текст подряд: ждём конца каждой фразы */
async function urPlay(){const a=$$('#kqb .urb, #kqb .urtx>p'),my=++urN;for(const e of a){if(my!==urN||!e.isConnected)return;a.forEach(x=>x.classList.toggle('on',x===e));try{await say(e.dataset.z||$('[data-do^="say:"]',e).dataset.do.slice(4))}catch(x){}
 for(let i=0;i<150&&my===urN&&e.isConnected&&(vNow||window.speechSynthesis?.speaking);i++)await new Promise(r=>setTimeout(r,100));await new Promise(r=>setTimeout(r,260))}a.forEach(x=>x.classList.remove('on'))}
Object.assign(ACT,{urpl(_,b){if($('#kqb .on')){urN++;vStop();$$('#kqb .on').forEach(x=>x.classList.remove('on'));return}urPlay()},
 urpy(_,b){const on=b.getAttribute('aria-pressed')!=='true';st.sn.py=on?1:0;save();b.setAttribute('aria-pressed',on);$$('#kqb .urx').forEach(e=>e.classList.toggle('nopy',!on))},
 urtr(_,b){const on=b.getAttribute('aria-pressed')!=='true';st.sn.urt=on?1:0;save();b.setAttribute('aria-pressed',on);$$('#kqb .urx').forEach(e=>e.classList.toggle('notr',!on))},
 urw(w,b){const g=urGl(w);$('.urpop')?.remove();if(!g)return;try{urN++;say(w)}catch(e){}const p=document.createElement('div'),r=b.getBoundingClientRect();p.className='urpop';p.innerHTML=`<b class="zh1">${esc(w)}</b><span>${toned(g[0])}</span><p>${esc(g[1])}</p>`;$('.kq').append(p);const W=p.offsetWidth,H=p.offsetHeight;p.style.left=Math.max(12,Math.min(innerWidth-W-12,r.left+r.width/2-W/2))+'px';p.style.top=(r.top-H-8>60?r.top-H-8:r.bottom+8)+'px'},
 urin(w){const t=$('#urta');if(!t)return;const a=t.selectionStart??t.value.length,b=t.selectionEnd??a;t.value=t.value.slice(0,a)+w+t.value.slice(b);t.selectionStart=t.selectionEnd=a+w.length;kqBeep('tap');urSt()},
 urdel(){const t=$('#urta');if(!t)return;const a=t.selectionStart??t.value.length;if(!a)return;t.value=t.value.slice(0,a-1)+t.value.slice(a);t.selectionStart=t.selectionEnd=a-1;urSt()},
 urmic(){const r0=kqR,q=r0?.q[r0.i];if(!q||q.on)return;urN++;vStop();const z=urZ(q.z);try{const r=new SR();r.lang='zh-CN';r.maxAlternatives=4;r.onresult=e=>{const a=[...e.results[0]].map(x=>cmp(z,x.transcript)).sort((x,y)=>y.p-x.p)[0];q.r={...a,p:Math.min(100,a.p)};if(a.p>=60)kqBeep('ok')};r.onerror=e=>{if(/not-allowed|service|audio-capture/.test(e.error)){micOff=true;toast(L('The microphone is off. Repeat aloud','Микрофон недоступен. Повторяй вслух','Микрофон қолжетімсіз. Дауыстап қайтала'))}else toast(L("Didn't catch that, try again",'Не расслышал, попробуй ещё','Естілмеді, қайта көр'))};r.onend=()=>{q.on=0;if(kqR===r0&&r0.q[r0.i]===q)urRe()};r.start();q.on=1;urRe()}catch(e){micOff=true;urRe()}},
 urai(id){const x=urW()[id],k=id.slice(1).split(':').slice(0,2).join(':'),w=UR[k]?.w;if(!x||!w)return;const m=`${L('Check my Chinese text. Show the mistakes, explain each one simply and give a corrected version. Topic','Проверь мой текст на китайском. Покажи ошибки, просто объясни каждую и дай исправленный вариант. Тема','Қытайша мәтінімді тексер. Қателерді көрсет, әрқайсысын қарапайым түсіндір және түзетілген нұсқасын бер. Тақырып')}: ${urT(w.p)}.\n\n${x.t}`;kqClose();location.hash='ai';setTimeout(()=>chSend(m),350)},
 urgo(a){const up=a[1]==='p',l=+a[up?2:1],n=up?urPk(l).map((_,i)=>urPN(l,i)).find(x=>x.id===a):urNode(a.slice(1,a.lastIndexOf(':')),a.split(':').pop());if(n)kqStart(n,urMake(n))},
 url(l){kqS().l=+l;save();render(1)},urs(k){st.sn.urs=k;save();render(1)}});
document.addEventListener('click',e=>{if(!e.target.closest('ruby'))$('.urpop')?.remove()});

/* ---------- страница: все уроки по навыкам, без замков ---------- */
V.uroki=()=>{const T0=L('HSK lessons by skill','Уроки HSK по навыкам','Дағды бойынша HSK сабақтары');if(!KD||!UR||!FT){kqLoad().then(()=>base==='uroki'&&!kqR&&render(1)).catch(()=>{});return `<div class="pg" data-raw><div class="wrap">${pgH(T0)}<p class="mute">${L('Loading lessons','Загружаю уроки','Сабақтар жүктелуде')}</p></div></div>`}
 const l=kqS().l,k=st.sn.urs||'v',a=k==='v'?urPk(l).map((_,i)=>urPN(l,i)):Object.keys(UR).filter(x=>x.startsWith(l+':')).map(x=>urNode(x,k)),dn=a.filter(n=>kqD(n.id)).length;
 return `<div class="pg" data-raw><div class="wrap">${pgH(T0,`<div class="seg3" role="tablist">${[1,2,3,4].map(x=>`<button role="tab" data-do="url:${x}" aria-selected="${x===l}">HSK ${x}</button>`).join('')}</div>`)}
 <div class="seg3 kqv" role="tablist">${URS().map(x=>`<button role="tab" data-do="urs:${x[0]}" aria-selected="${x[0]===k}">${x[2]}</button>`).join('')}</div>
 <div class="urh"><p>${URS().find(x=>x[0]===k)[3]}</p><span>${dn} / ${a.length}</span></div>
 <div class="urg ${k}">${a.map(n=>{const q=kqD(n.id),w=n.key&&UR[n.key].w,f=k==='e'&&w.f&&FT.s[w.f];return `<button data-do="urgo:${n.id}">${k==='v'?`<span class="ur4">${n.ws.slice(0,4).map(x=>urImg(FT.w[x[0]])).join('')}</span>`:f?`<span class="ur1">${urImg(f,'sc')}</span>`:k==='e'?`<span class="ur1 no">${ic('pen')}</span>`:''}<b>${k==='e'?esc(urT(w.p)):k==='v'?`<span class="zh1">${esc(n.nm)}</span>`:esc(n.nm)}</b><small>${k==='v'?n.ws.length+' '+L('words','слов','сөз'):k==='e'?(f?L('Describe the photo','Опиши фото','Фотоны сипатта'):L('Short essay','Мини-эссе','Шағын эссе')):`<span class="zh1">${esc(urZ(k==='d'?UR[n.key].d[0][1]:UR[n.key].t[0][0]))}</span>`}</small>${q?kqStars(q):''}</button>`}).join('')}</div></div></div>`};

/* авторы фото на странице источников */
AFTER.sources=(f=>()=>{f?.();dj('foto').then(F=>{const e=$('#srf');if(!e)return;const by={};for(const k of ['w','s'])for(const z in F[k])(by[F[k][z]]||=[]).push(z);e.innerHTML=Object.entries(F.c).map(([id,c])=>`<li><span class="zh1">${esc([...new Set((by[id]||[]).filter(z=>/[\u4e00-\u9fff]/.test(z)))].join(', '))}</span> <a href="${esc(c[2])}" target="_blank" rel="noopener">${esc(c[0])}</a>, ${esc(c[1])}</li>`).join('')}).catch(()=>{})})(AFTER.sources);
