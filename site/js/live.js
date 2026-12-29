/* ---------- живой голос, тоны, живые сроки ---------- */
/* dir: папка со своими MP3 (audio/hsk/), файлы делает tools/make_voice.py. Пусто: берём готовые наборы из data/voice.json */
const VOICE={dir:'',remote:['https://dict.youdao.com/dictvoice?type=2&audio=','https://fanyi.baidu.com/gettts?lan=zh&spd=3&source=web&text=']};
let vIdx=null,vNow=null,vAC=null;const vPack={};
const vLoad=()=>vIdx||(vIdx=fetch('data/voice.json'+(window.VER||'')).then(r=>r.ok?r.json():Promise.reject()).catch(()=>{vIdx=null;return {p:[],i:{}}}));
const vBuf=n=>vPack[n]||(vPack[n]=fetch('audio/'+n+'.mp3'+(n.startsWith('live-')?window.VER||'':'')).then(r=>r.ok?r.arrayBuffer():Promise.reject()).catch(e=>{delete vPack[n];throw e}));
const vStop=()=>{if(vNow){try{vNow.pause?vNow.pause():vNow.stop()}catch(e){}vNow=null}window.speechSynthesis?.cancel()};
function wave(t,on){$$('[data-do^="say:"],[data-do^="slow:"]').forEach(b=>b.classList.toggle('snd',on&&b.dataset.do.slice(b.dataset.do.indexOf(':')+1)===t))}
const vPlay=(src,rate,end)=>new Promise((ok,no)=>{const a=new Audio();a.preservesPitch=a.webkitPreservesPitch=true;a.src=src;a.playbackRate=rate;vNow=a;a.onended=end;a.onerror=()=>no(Error('audio'));a.play().then(()=>{a.playbackRate=rate;ok()},no)});
/* если браузер не пускает blob-ссылки, играем через Web Audio */
async function vRaw(buf,rate,end){vAC=vAC||new (window.AudioContext||window.webkitAudioContext)();await vAC.resume?.();const b=await vAC.decodeAudioData(buf.slice(0)),s=vAC.createBufferSource();s.buffer=b;s.playbackRate.value=rate<1?.82:1;s.connect(vAC.destination);s.onended=end;vNow=s;s.start()}
let vN=0;
async function say(t,slow){t=String(t).trim();if(!t)return;const n=++vN,rate=slow?.68:1,end=()=>{if(n===vN){wave(t,false);vNow=null}return true};vStop();wave('',false);wave(t,true);const live=()=>n===vN;
 try{if(VOICE.dir)try{return await vPlay(VOICE.dir+encodeURIComponent(t)+'.mp3',rate,end)}catch(e){if(!live())return}
  const x=await vLoad(),r=x.i[t];if(!live())return;
  if(r){try{const b=(await vBuf(x.p[r[0]])).slice(r[1],r[1]+r[2]);if(!live())return;const u=URL.createObjectURL(new Blob([b],{type:'audio/mpeg'}));try{return await vPlay(u,rate,()=>{URL.revokeObjectURL(u);end()})}catch(e){if(e?.name==='NotAllowedError')return end();if(!live())return;return await vRaw(b,rate,end)}}catch(e){if(!live())return}}
  if(!IN&&navigator.onLine)for(const h of VOICE.remote)try{return await vPlay(h+encodeURIComponent(t),rate,end)}catch(e){if(!live())return;if(e?.name==='NotAllowedError')return end()}
  /* запасной вариант: лучший китайский голос устройства */
  const s=window.speechSynthesis;if(!s){end();return toast('Этот браузер не умеет озвучивать')}loadV();const zh=voices.filter(v=>/^zh[-_]?(CN|Hans)?/i.test(v.lang)&&!/HK|TW/i.test(v.lang)),v=zh.find(v=>/neural|natural|premium|enhanced|xiaoxiao|yunxi/i.test(v.name))||zh.find(v=>/google|tingting|siri/i.test(v.name))||zh[0];
  if(voices.length&&!v){end();return toast('На устройстве нет китайского голоса')}const u=new SpeechSynthesisUtterance(t);u.lang='zh-CN';u.rate=slow?.55:.85;if(v)u.voice=v;u.onend=u.onerror=end;s.speak(u)}catch(e){end()}}
/* пара кнопок: обычная скорость и медленно */
const wav='<i class="wv" aria-hidden="true"><b></b><b></b><b></b><b></b></i>';
const spk=(t,big)=>`<span class="spk ${big?'big':''}"><button type="button" data-do="say:${esc(t)}" aria-label="${L('Listen','Послушать','Тыңдау')}">${ic('say')}${wav}${big?`<span data-raw>${L('Listen','Послушать','Тыңдау')}</span>`:''}</button><button type="button" data-do="slow:${esc(t)}" aria-label="${L('Listen slowly','Послушать медленно','Баяу тыңдау')}">${wav}<span data-raw>${big?L('Slowly','Медленно','Баяу'):'0.7x'}</span></button></span>`;
/* цвет тона: 1 красный, 2 зелёный, 3 синий, 4 фиолетовый */
const TONE=[/[āēīōūǖ]/i,/[áéíóúǘ]/i,/[ǎěǐǒǔǚ]/i,/[àèìòùǜ]/i];
const toned=p=>esc(p).replace(/[bpmfdtnlgkhjqxzcsryw]{0,2}[iuüīíǐìūúǔùǖǘǚǜ]?[aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+(?:ng?(?![aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ])|r(?![aeiouāáǎàēéěèīíǐìōóǒòūúǔù]))?/gi,s=>{const i=TONE.findIndex(r=>r.test(s));return `<i class="t${i+1}">${s}</i>`});

/* ----- сроки считаются от текущей минуты ----- */
const endOf=iso=>new Date(iso+'T23:59:59+08:00').getTime();
function dleft(iso){if(!iso)return {k:'na',ms:9e15,n:null,t:'Срок уточняем'};const ms=endOf(iso)-Date.now(),n=Math.floor(ms/864e5),h=Math.floor(ms/36e5)%24;
 return ms<0?{k:'off',ms,n:-1,t:'Приём закрыт'}:n<30?{k:'hot',ms,n,t:n?`Осталось ${n} ${plural(n,'день','дня','дней')}`:`Осталось ${h} ч`,h}:{k:'ok',ms,n,t:`Осталось ${n} ${plural(n,'день','дня','дней')}`,h}}
const DK={ok:'Успеваешь',hot:'Срочно',off:'Приём закрыт',na:'Уточняем'};
const lds=(iso,full)=>{const d=dleft(iso);return `<span class="ld ${d.k}" data-ld="${iso||''}" ${full?'data-full="1"':''}><i></i>${d.k==='off'||d.k==='na'?`<span>${d.t}</span>`:full?`<b>${DK[d.k]}</b><span>${d.t}${d.n?` ${d.h} ч`:''}</span>`:`<span>${d.t}</span>`}</span>`};
setInterval(()=>{if(!document.hidden)$$('[data-ld]').forEach(e=>{const h=lds(e.dataset.ld,e.dataset.full),t=document.createElement('div');t.innerHTML=h;if(t.firstChild.textContent!==e.textContent||st.lang!=='ru')e.replaceWith(t.firstChild)})},60000);
/* ближайший открытый этап вуза */
const rounds=u=>(window.UX?.[u.id]?.r||(u.dl?[[u.dl[0],'Приём заявок']]:[]));
const nextR=u=>{const a=rounds(u);return a.find(x=>endOf(x[0])>Date.now())||a.at(-1)||null};
const uIso=u=>nextR(u)?.[0]||'';
const canGo=u=>{const d=dleft(uIso(u));return d.k==='ok'||d.k==='hot'};
const reveal=()=>{}; // появление при прокрутке убрано: из-за него блоки налезали друг на друга
/* свои файлы данных, грузятся один раз */
/* казахские значения слов HSK, примеров и частей иероглифов: data/hsk_kk.json, грузится только для казахского.
 w[2] и пример остаются на месте, просто отдают нужный язык */
let KKW=null,kkwP=null;const kkRdy=()=>st.lang!=='kk'||KKW?Promise.resolve():kkwP||(kkwP=dj('hsk_kk').then(d=>{KKW=d}).catch(()=>{kkwP=null}));
const kkGet=(o,i,f)=>{const r=o[i];Object.defineProperty(o,i,{enumerable:true,configurable:true,get:()=>st.lang==='kk'&&KKW&&f(r)||r})};
const kkWd=w=>{kkGet(w,2,()=>KKW.w[w[0]]);if(w[5]?.[2])kkGet(w[5],2,r=>KKW.e[r])};
const DJ={};const dj=n=>DJ[n]||(DJ[n]=fetch('data/'+n+'.json'+(window.VER||'')).then(r=>r.ok?r.json():Promise.reject(Error(n))).then(d=>n.startsWith('hsk3_words')?kkRdy().then(()=>(d.forEach(kkWd),d)):d).catch(e=>{delete DJ[n];throw e}));
HSK.forEach(kkWd);kkRdy().then(()=>{if(KKW&&window.BOOTED)document.readyState==='complete'?render(1):addEventListener('load',()=>render(1))});
const srcL=t=>`<p class="srcl">${ic('book')}<span>${t}</span></p>`;
const bdg=o=>o?`<span class="bdg of">${ic('shield')}Формат CSCA 2026</span>`:`<span class="bdg">Тренажёр Feiluna</span>`;
/* сообщение об ошибке в задании */
const rep=q=>`<button class="tl q sm" data-do="rep1">Нашли ошибку в условии?</button>`;
Object.assign(ACT,{drawer(){drw&&drwX()}});
/* боковая шторка */
let drw=null;
function drawer(title,html){drwX();drw=document.createElement('div');drw.className='drw';drw.innerHTML=`<div class="dbk" data-do="drawer"></div><aside role="dialog" aria-modal="true" aria-label="${esc(title)}"><header><b>${title}</b><button class="ib" data-do="drawer" aria-label="Закрыть">${ic('x')}</button></header><div class="dbd">${html}</div></aside>`;(dlg.open?dlg:document.body).append(drw);drw.b=document.activeElement;$('.ib',drw).focus({preventScroll:true})}
function drwX(){if(!drw)return;const d=drw;drw=null;d.classList.add('out');d.b?.focus?.({preventScroll:true});setTimeout(()=>d.remove(),calm?0:260)}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&drw){e.preventDefault();e.stopImmediatePropagation();drwX()}},true);
