/* ---------- основа: состояние, язык, деньги, окна ---------- */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const HTML=document.documentElement,IN=!!window.claude,calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const SITE=IN?'https://claude.ai/artifact/CyrzNjpnfpSDsuaFo2UA1v':location.origin+(HTML.dataset.pg!=null?'/':location.pathname);
const I={menu:'<path d="M4 7h16M4 17h16"/>',x:'<path d="M18 6 6 18M6 6l12 12"/>',search:'<circle cx="11" cy="11" r="7.5"/><path d="m21 21-4.500-4.500"/>',heart:'<path d="M20.400 5.600a5.400 5.400 0 0 0-7.600 0L12 6.400l-.8-.8a5.400 5.400 0 1 0-7.600 7.600L12 21.500l8.400-8.300a5.400 5.400 0 0 0 0-7.600z"/>',down:'<path d="m6 9 6 6 6-6"/>',right:'<path d="M5 12h14M13 6l6 6-6 6"/>',left:'<path d="M19 12H5M11 6l-6 6 6 6"/>',check:'<path d="m5 12.500 4.500 4.500L19 7.500"/>',plus:'<path d="M12 5v14M5 12h14"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.900 4.900l1.400 1.400M17.700 17.700l1.400 1.400M2 12h2M20 12h2M4.900 19.100l1.400-1.400M17.700 6.300l1.400-1.400"/>',moon:'<path d="M20.500 14.500A8.500 8.500 0 0 1 9.500 3.500a8.500 8.500 0 1 0 11 11z"/>',home:'<path d="m3.500 10.500 8.500-7 8.500 7V20a1 1 0 0 1-1 1h-5v-6h-5v6h-5a1 1 0 0 1-1-1z"/>',cap:'<path d="m2 9.500 10-5 10 5-10 5zM6 11.500V17c3.500 2.700 8.500 2.700 12 0v-5.500M22 9.500V15"/>',plan:'<rect x="3.500" y="5" width="17" height="16" rx="3"/><path d="M8 3v4M16 3v4M8.500 14l2.500 2.500 4.500-4.500"/>',test:'<path d="M9 3.500h6a1 1 0 0 1 1 1V6H8V4.500a1 1 0 0 1 1-1zM16 5h2a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2M8.500 13.500l2.200 2.200 4.300-4.400"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500a7.500 7.500 0 0 1 15 0"/>',eye:'<path d="M2 12s3.600-7 10-7 10 7 10 7-3.600 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',eyeoff:'<path d="M3 3l18 18M10 5.200A9.600 9.600 0 0 1 12 5c6.400 0 10 7 10 7a17 17 0 0 1-3 3.800M6.500 6.600A17 17 0 0 0 2 12s3.600 7 10 7a9.600 9.600 0 0 0 5-1.400M9.900 9.900a3 3 0 0 0 4.200 4.200"/>',up:'<path d="M12 19V5M6 11l6-6 6 6"/>',help:'<path d="M21 12a8.500 8.500 0 0 1-12.600 7.400L3.500 20.500l1.200-4.700A8.500 8.500 0 1 1 21 12z"/><path d="M9.800 9.800a2.300 2.300 0 1 1 3.300 2c-.7.400-1.100.8-1.100 1.500M12 16h.01"/>',share:'<path d="M10 13.500a4.500 4.500 0 0 0 6.600.4l2.600-2.600a4.500 4.500 0 0 0-6.400-6.400l-1.400 1.400M14 10.500a4.500 4.500 0 0 0-6.600-.4l-2.600 2.600a4.500 4.500 0 0 0 6.400 6.400l1.400-1.400"/>',cal:'<rect x="3.500" y="5" width="17" height="16" rx="3"/><path d="M8 3v4M16 3v4M3.500 10h17M12 13v5M9.500 15.500h5"/>',say:'<path d="M11 5 6 9H3v6h3l5 4zM15.500 9a4.300 4.300 0 0 1 0 6M18.500 6a8.500 8.500 0 0 1 0 12"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>',play:'<path d="M8 5.500v13l10.500-6.500z" fill="currentColor"/>',walk:'<circle cx="13" cy="4.500" r="1.700"/><path d="m9 21 2.500-6L9 12.500l1-5 3-1 2.500 3.500 3 1M11.500 15l3 2.500 1 3.500M10 7.500 7 9.500l-.5 3"/>',print:'<path d="M7 8V3.500h10V8M7 17H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M7 14h10v6.500H7z"/>',out:'<path d="M7 17 17 7M8 7h9v9"/>',bus:'<rect x="4" y="4" width="16" height="14" rx="3"/><path d="M4 12h16M8 18v2.500M16 18v2.500M8 15h.01M16 15h.01"/>',flag:'<path d="M5 21V4h12l-2 4 2 4H5"/>',send:'<path d="M4 12 20.500 4 15 20.500l-3.500-7z"/>',gear:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.200"/><circle cx="9" cy="17" r="2.200"/>',copy:'<rect x="8.500" y="8.500" width="12" height="12" rx="2.500"/><path d="M15.500 8.500v-3a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3"/>'};
const ic=n=>`<svg class="ic" data-i="${n}" viewBox="0 0 24 24" aria-hidden="true">${I[n]}</svg>`;
const MARK='<svg viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="10" fill="currentColor"/><path d="M13 28V12l14 16V12" fill="none" stroke="var(--bg)" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const {U,TO:TOURS,D:DIR}=DATA;
const CITY={'Пекин':['北京',116.4,39.9,'l',-2,28,'beijing'],'Шанхай':['上海',121.47,31.23,'r',5,29,'shanghai'],'Нанкин':['南京',118.79,32.06,'lu',4,29,'nanjing'],'Ханчжоу':['杭州',120.15,30.27,'rd',6,30,'hangzhou'],'Ухань':['武汉',114.3,30.59,'l',6,31,'wuhan'],'Гуанчжоу':['广州',113.26,23.13,'l',16,29,'guangzhou'],'Чэнду':['成都',104.06,30.66,'l',7,27,'chengdu'],'Сиань':['西安',108.95,34.27,'l',1,28,'xian'],'Харбин':['哈尔滨',126.53,45.8,'l',-17,24,'harbin'],'Сямэнь':['厦门',118.09,24.48,'r',14,30,'xiamen']};
const DIRS={it:'IT',biz:'Бизнес и экономика',eng:'Инженерия',med:'Медицина',hum:'Гуманитарные'};
/* UOFF: вузы, скрытые в админке. Из списков их нет, но страницы, где они названы, не падают */
const UOFF={},by=id=>U.find(u=>u.id===id)||UOFF[id],tour=id=>TOURS.find(t=>t.id===id);

/* ---------- состояние. Ключ и поля старой версии сохранены ---------- */
const KEY='china-uni-v1',F0={q:'',lang:'',sort:'rank',city:'',csc:false,nohsk:false};
const fresh=()=>({fav:[],city:'Пекин',live:1500,docs:[],f:{...F0},cur:'CNY',user:null,ank:{sys:'5',gpa:'',lang:'no',bud:'any',dir:'',ach:[],cls:'',csca:'',txt:''},got:[],ess:{uni:'',dir:'it',sec:{},yr:{}},prep:{n:0,ok:0,days:[],t:{},mock:[]},cs:{sub:'math',mode:'train',en:false,ql:''},exam:null,mode:'full',
 lang:'en',theme:'light',xp:{n:0,log:[]},plan:null,trk:{},hsk:{},hk:{},ava:null,mail:'',essay:'',talk:{},set:{letters:true,time:'19:00'},h3:{},hv:{v:3,l:1,d:0},les:{},lst:{},wk7:[],mj:'',dk:[],soon:false,sn:{}});
let st=fresh();
const isO=v=>!!v&&typeof v==='object'&&!Array.isArray(v),kind=v=>Array.isArray(v)?'a':isO(v)?'o':typeof v;
const blend=(base,d)=>{const r={...base};for(const k of Object.keys(d)){const b=base[k],v=d[k];if(v==null)continue;if(b==null){r[k]=v;continue}if(kind(b)!==kind(v))continue;r[k]=isO(b)?blend(b,v):v}return r};
const merge=d=>{if(!isO(d))return;const keep=Object.keys(st);d=Object.fromEntries(keep.filter(k=>k in d).map(k=>[k,d[k]]));st=blend(st,d);
 const e=st.exam;if(!(isO(e)&&Array.isArray(e.qs)&&e.qs.length&&Array.isArray(e.ans)&&(PREP[e.s]||e.s==='hsk')))st.exam=null;
 const p=st.plan;if(!(isO(p)&&/^\d{4}-\d\d-\d\d$/.test(p.date)&&Array.isArray(p.subs)&&isO(p.done)&&p.start))st.plan=null;
 if(!isO(st.user))st.user=null;if(!isO(st.ava)||!(typeof st.ava.img==='string'&&st.ava.img.startsWith('data:image/')||(Number.isInteger(st.ava.i)&&st.ava.i>=0&&st.ava.i<8)))st.ava=null;
 for(const k of Object.keys(st.trk))if(!by(k)||!isO(st.trk[k]))delete st.trk[k];
 for(const k of Object.keys(st.prep.t))if(!Array.isArray(st.prep.t[k]))delete st.prep.t[k];
 st.fav=st.fav.filter(by);if(!CITY[st.city])st.city='Пекин';if(st.f.city&&!CITY[st.f.city])st.f.city='';if(!PREP[st.cs.sub])st.cs.sub='math';if(!['ru','kk','en'].includes(st.lang))st.lang='en';if(!['CNY','KZT','RUB','UZS','USD'].includes(st.cur))st.cur='CNY'};
try{merge(JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
/* сайт теперь на английском: один раз переключаем и тех, кто заходил раньше */
if(!st.sn.en1){st.lang='en';st.sn.en1=1}
/* язык условий раньше запоминался навсегда и оставался чужим после смены языка сайта: один раз сбрасываем */
if(!st.sn.ql1){delete st.cs.ql;st.sn.ql1=1}
/* язык, выбранный на этом устройстве, важнее того, что пришёл с сервера */
const devL=l=>{try{if(l)localStorage.setItem('fl-lang',l);return localStorage.getItem('fl-lang')||''}catch(e){return ''}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){toast('Память браузера заполнена')}window.claude?.hot?.snapshot?.(()=>st);window.onSave?.()};

/* ---------- аккаунты. Сейчас адаптер пишет в браузер.
 С сервером (папка server) входом занимается srv.js ---------- */
const Store={
 K:'china-uni-acc',
 all(){try{return JSON.parse(localStorage.getItem(this.K)||'{}')}catch(e){return {}}},
 put(a){try{localStorage.setItem(this.K,JSON.stringify(a))}catch(e){}},
 async hash(p,salt){const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(p),'PBKDF2',false,['deriveBits']);
  const b=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:150000,salt:Uint8Array.from(salt.match(/../g),x=>parseInt(x,16))},k,256);return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')},
 salt:()=>[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join(''),
 has(e){return !!this.all()[e]},
 async register(e,p,data){const a=this.all();if(a[e])return false;const s=this.salt();a[e]={salt:s,hash:await this.hash(p,s),data};this.put(a);return true},
 async login(e,p){const u=this.all()[e];return u&&await this.hash(p,u.salt)===u.hash?u.data||{}:null},
 async reset(e,p){const a=this.all();if(!a[e])return false;const s=this.salt();a[e].salt=s;a[e].hash=await this.hash(p,s);this.put(a);return true},
 sync(){const e=st.user?.email,a=this.all();if(e&&a[e]){a[e].data=st;this.put(a)}},
 drop(e){const a=this.all();delete a[e];this.put(a)}};

/* ---------- язык ---------- */
const DICT=window.I18N||(window.I18N={}),MISS=new Set();
const MONEY=/(?:¥|\$)\d[\d \u00a0]*(?:[.,]\d+)?(?: млн| M)?|\d[\d \u00a0.,]*(?: млн| M)? ?(?:₸|₽|сум|UZS)/g,MON=['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
const MONS={kk:['қаңтар','ақпан','наурыз','сәуір','мамыр','маусым','шілде','тамыз','қыркүйек','қазан','қараша','желтоқсан'],en:['January','February','March','April','May','June','July','August','September','October','November','December']};
function T(s){if(st.lang==='ru'||!s||!/[а-яё]/i.test(s))return s;const d=DICT[st.lang]||{},m=s.match(/^(\s*)([\s\S]*?)(\s*)$/),raw=m[2].replace(/\s+/g,' ');
 const r=tr1(raw,d);if(r!=null)return m[1]+r+m[3];
 for(const sep of [', ',' · ','. ']){const p=raw.split(sep);if(p.length>1){const q=p.map(x=>/[а-яё]/i.test(x)?tr1(x,d):x);if(q.every(x=>x!=null))return m[1]+q.join(sep)+m[3]}}
 MISS.add(raw);return s}
function tr1(raw,d){if(raw in d)return d[raw];const v=[],mm=[];
 let k=raw.replace(MONEY,x=>{const t=x.replace(/[ ,.]+$/,'');v.push(t);return '#'+x.slice(t.length)}).replace(/\d+(?:[ \u00a0]\d{3})*(?:[.,]\d+)?|#/g,x=>{if(x!=='#')v.push(null);return x==='#'?'#':'#'});
 /* порядок чисел восстанавливаем по исходной строке */
 const vals=raw.match(new RegExp(MONEY.source+'|\\d+(?:[ \\u00a0]\\d{3})*(?:[.,]\\d+)?','g'))||[];
 k=k.replace(new RegExp('(^|[^а-яё])('+MON.join('|')+')(?![а-яё])','g'),(_,a,x)=>{mm.push(MON.indexOf(x));return a+'~'});
 if(k==='# ~')return vals[0]+' '+MONS[st.lang][mm[0]];if(!(k in d))return null;let i=0,j=0;const V=vals.map(x=>x.replace(/[ ,.]+$/,''));
 return d[k].replace(/#(\d)?|~/g,(x,n)=>x==='~'?MONS[st.lang][mm[j++]]:n?V[n-1]:V[i++])}
const skip=e=>!e||e.closest('[data-raw],script,style,textarea');
function walk(root){if(st.lang==='ru')return;if(root.nodeType===3){if(!skip(root.parentElement)){const t=T(root.data);if(t!==root.data)root.data=t}return}if(root.nodeType!==1||skip(root))return;
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),a=[];while(w.nextNode())a.push(w.currentNode);
 for(const n of a)if(/[а-яё]/i.test(n.data)&&!skip(n.parentElement)){const t=T(n.data);if(t!==n.data)n.data=t}
 for(const e of [root,...root.querySelectorAll('[placeholder],[aria-label],[alt],[title]')])for(const k of ['placeholder','aria-label','alt','title']){const v=e.getAttribute?.(k);if(v&&!skip(e)){const t=T(v);if(t!==v)e.setAttribute(k,t)}}}
new MutationObserver(m=>{if(st.lang!=='ru')for(const x of m){if(x.type==='characterData')walk(x.target);else x.addedNodes.forEach(walk)}}).observe(document.body,{childList:true,subtree:true,characterData:true});
const plural=(n,a,b,c)=>n%10==1&&n%100!=11?a:n%10>1&&n%10<5&&(n%100<10||n%100>20)?b:c;
const cnt=n=>n+' '+plural(n,'вуз','вуза','вузов');

/* ---------- деньги ---------- */
const CUR={CNY:['¥',1,'Юань'],KZT:['₸',68.97,'Тенге'],RUB:['₽',12.38,'Рубль'],UZS:['сум',1791.96,'Сум'],USD:['$',.149,'Доллар']};
const sp=n=>n.toLocaleString('ru-RU').replace(/[\u00a0\u202f]/g,'\u00a0');
function nf(n){const [s,r]=CUR[st.cur]||CUR.CNY;if(st.cur==='CNY')return '¥'+sp(n);let v=n*r;const p=10**Math.max(0,Math.floor(Math.log10(v||1))-2);v=Math.round(v/p)*p;const t=v>=1e6?sp(v/1e6)+(st.lang==='en'?' M':' млн'):sp(v);return s==='$'?'$'+t:t+' '+(s==='сум'&&st.lang==='en'?'UZS':s)}
const conv=s=>st.cur==='CNY'?s:s.replace(/¥(\d[\d ]*\d|\d)(?: – (\d[\d ]*\d|\d))?/g,(_,a,b)=>{const q=x=>nf(+x.replace(/ /g,''));return q(a)+(b?' – '+q(b):'')});
const RATE='Курс на 22 декабря 2026, цены в другой валюте примерные.';

/* ---------- мелочи ---------- */
function toast(t){const d=document.createElement('div');d.textContent=t;(dlg.open?dlg:document.body).append($('#toast'));$('#toast').append(d);setTimeout(()=>d.remove(),2800)}
const day=(d=new Date())=>[d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0')).join('-');
const addDays=(s,n)=>{const d=new Date(s+'T12:00');d.setDate(d.getDate()+n);return day(d)},diff=(a,b)=>Math.round((new Date(b+'T12:00')-new Date(a+'T12:00'))/864e5);
const human=s=>{const [,m,d]=s.split('-');return +d+' '+MON[m-1]};
async function copy(t,msg){try{await navigator.clipboard.writeText(t)}catch(e){const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();document.execCommand('copy');a.remove()}toast(msg||'Скопировано')}
const race=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(null),ms))]);
async function cap(n){try{return await race(window.claude.use(n),7000)}catch(e){return null}}
async function saveFile(name,data,type){if(!IN){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);return true}
 try{const d=await cap('downloads');if(!d)throw 0;await d.save({filename:name,data});return true}catch(e){await copy(data,'Файл сохранить не вышло, текст скопирован');return false}}
/* события календаря: [{d:'2027-01-23',t:'Название'}], daily: время каждый день */
async function ics(ev,name,daily){const z=s=>s.replace(/-/g,''),tx=s=>T(s).replace(/([,;\\])/g,'\\$1'),now=new Date().toISOString().replace(/[-:]|\.\d+/g,'');
 const b=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Feiluna//RU',...ev.flatMap((e,i)=>['BEGIN:VEVENT','UID:nihao-'+z(e.d)+'-'+i+'-'+now+'@nihao','DTSTAMP:'+now,...(daily?['DTSTART:'+z(e.d)+'T'+daily.replace(':','')+'00','DURATION:PT20M','RRULE:FREQ=DAILY;COUNT='+e.n]:['DTSTART;VALUE=DATE:'+z(e.d),'DTEND;VALUE=DATE:'+z(addDays(e.d,1))]),'SUMMARY:'+tx(e.t),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:Feiluna','TRIGGER:'+(daily?'PT0M':'-P3D'),'END:VALARM','END:VEVENT']),'END:VCALENDAR'].join('\r\n');
 if(await saveFile(name+'.ics',b,'text/calendar'))toast('Файл календаря готов')}
/* печать: на своём хостинге системное окно, внутри Claude сохраняем страницу файлом */
async function printOut(title,body){const page=`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>body{font:15px/1.5 system-ui,sans-serif;max-width:760px;margin:32px auto;padding:0 20px;color:#111}h1{font-size:26px}h2{font-size:18px;margin:22px 0 4px}p{margin:3px 0}li{margin:6px 0}</style></head><body><h1>${esc(title)}</h1>${body}</body></html>`;
 if(!IN){const f=document.createElement('iframe');f.style.cssText='position:fixed;width:0;height:0;border:0';f.srcdoc=page;f.onload=()=>{f.contentWindow.print();setTimeout(()=>f.remove(),60000)};document.body.append(f);return}
 if(await saveFile('feiluna.html',page,'text/html'))toast('Файл готов. Открой его и нажми «Печать»')}
/* озвучка */
let voices=[];const loadV=()=>voices=window.speechSynthesis?.getVoices?.()||[];loadV();window.speechSynthesis?.addEventListener?.('voiceschanged',loadV);
/* опыт */
const LV=[[0,'Новичок'],[1000,'Кандидат'],[5000,'Стипендиат']],level=()=>{let i=0;while(LV[i+1]&&st.xp.n>=LV[i+1][0])i++;return i};
/* человек что-то решил или досмотрел: можно спросить оценку, окно в ocenka.js */
let rtQ=0;const rtGo=()=>{rtQ=rtQ||Date.now()};
function addXP(n,t,el){if(t!=='Создал аккаунт')rtGo();const l=level();st.xp.n+=n;const d=day(),a=st.xp.log,z=a[0];if(z&&z.t===t&&z.d===d)z.x+=n;else a.unshift({t,x:n,d});st.xp.log=a.slice(0,120);touch();
 if(el&&n>4){const r=el.getBoundingClientRect(),f=document.createElement('div');f.className='fly';f.textContent='+'+n+' XP';f.style.cssText=`left:${Math.min(innerWidth-110,r.left)}px;top:${r.top}px`;(dlg.open?dlg:document.body).append(f);setTimeout(()=>f.remove(),1000)}
 if(level()>l)toast('Новый уровень: '+LV[level()][1])}
const touch=()=>{const d=day();if(!st.prep.days.includes(d))st.prep.days=[...st.prep.days,d].slice(-400)};
function streak(){const s=new Set(st.prep.days),d=new Date();if(!s.has(day(d)))d.setDate(d.getDate()-1);let n=0;while(s.has(day(d))){n++;d.setDate(d.getDate()-1)}return n}
/* аватары */
/* аватары: восемь планет. Пока своего фото нет, планету выбирает почта, поэтому у каждого она своя */
const AVP=(bg,c,sh,mid='',top='',back='')=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect width="96" height="96" fill="${bg}"/><g fill="#fff"><circle cx="17" cy="27" r="1.6"/><circle cx="78" cy="17" r="2"/><circle cx="83" cy="70" r="1.4"/><circle cx="24" cy="80" r="1.8"/></g>${back}<clipPath id="p"><circle cx="48" cy="48" r="27"/></clipPath><g clip-path="url(#p)"><rect width="96" height="96" fill="${c}"/>${mid}<path d="M96 0H40C72 14 76 62 34 82L60 96H96z" fill="${sh}" opacity=".42"/></g>${top}</svg>`).replace(/'/g,'%27')}")`;
const AVR=(c,w=4)=>[`<path d="M12 60C4 46 84 14 88 32" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity=".55"/>`,`<path d="M88 32C92 48 18 78 12 60" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`];
const AV=[
 [()=>L('Blue planet with a ring','Синяя планета с кольцом','Сақиналы көк ғаламшар'),AVP('#0E1638','#3F63F2','#0B1550','<path d="M14 40Q48 26 84 34V26H14z" fill="#8FA9FF"/>',AVR('#F2C879')[1],AVR('#F2C879')[0])],
 [()=>L('Ocean','Океан','Мұхит'),AVP('#0B2A33','#2E93A6','#06303B','<path d="M20 38q12-12 22-4t18-6l4 12-14 8-6 12-12-6zM54 66l14-8 10 10-12 12z" fill="#E9D9A8"/>')],
 [()=>L('Moon','Луна','Ай'),AVP('#26304A','#E8E6DE','#6D7288','<g fill="#C9C6BA"><circle cx="38" cy="38" r="7"/><circle cx="56" cy="54" r="9"/><circle cx="36" cy="62" r="4.500"/><circle cx="58" cy="34" r="3.500"/></g>')],
 [()=>L('Striped giant','Полосатый гигант','Жолақты алып'),AVP('#3A2320','#E9C9A0','#6B3A2C','<path d="M10 36h80v7H10zM10 52h80v11H10z" fill="#C9764F"/><ellipse cx="42" cy="57" rx="8" ry="4" fill="#F3E3C8"/>')],
 [()=>L('Red planet','Красная планета','Қызыл ғаламшар'),AVP('#F0D9C2','#C9583A','#6E2418','<path d="M26 20h44q-8 12-22 9t-22 1z" fill="#FBF3EA"/><path d="M20 56q16-8 26 0t24-2v6q-14 8-26 2t-24 2z" fill="#A9432B"/>')],
 [()=>L('Eclipse','Затмение','Тұтылу'),AVP('#15161C','#15161C','#000','',`<circle cx="48" cy="48" r="27" fill="none" stroke="#F6E7C6" stroke-width="2.500"/><circle cx="68" cy="29" r="6" fill="#FFF7E4"/>`)],
 [()=>L('Ice world','Ледяной мир','Мұзды әлем'),AVP('#5E86B8','#E2F1FA','#4C7BAA','<path d="M18 58l18-14 12 10 14-16 20 18v8L62 50 48 66 36 56 18 68z" fill="#A9D2EC"/>','<circle cx="78" cy="42" r="6" fill="#F6FBFF"/>')],
 [()=>L('Jade planet','Нефритовая планета','Нефрит ғаламшар'),AVP('#10302A','#5FB08C','#0B3A2C','<path d="M14 54q34-12 70 2v10q-36-14-70-2z" fill="#A5DCBE"/>',AVR('#E8F3E6',3)[1],AVR('#E8F3E6',3)[0])]];
const avI=()=>st.ava?.i??[...(st.user?.email||st.user?.name||'')].reduce((a,c)=>(a*31+c.charCodeAt())%9973,0)%8;
const ava=(s='')=>{const a=st.ava;return a?.img?`<img class="ava" ${s} src="${esc(a.img)}" alt="">`:`<span class="ava" ${s} style='background-image:${AV[avI()][1]}' aria-hidden="true"></span>`};
const tip=k=>`<button class="tip" data-do="tip:${k}" aria-label="Что это значит?">?</button>`;
/* список вместо select */
const DD={};
function dd(id,opts,val,on,cls='',label=''){DD[id]={opts,on};const cur=opts.find(o=>o[0]===String(val))||opts[0];return `<div class="dd ${cls}" data-dd="${id}"><button type="button" aria-haspopup="listbox" aria-expanded="false" ${label?`aria-label="${label}"`:''} data-v="${esc(cur[0])}"><span>${cur[1]}</span>${ic('down')}</button></div>`}
function ddClose(){$$('.dd ul').forEach(u=>u.remove());$$('.dd>button').forEach(b=>b.setAttribute('aria-expanded','false'))}
function ddOpen(el){const id=el.dataset.dd,b=$('button',el),was=b.getAttribute('aria-expanded')==='true';ddClose();if(was)return;b.setAttribute('aria-expanded','true');
 const ul=document.createElement('ul');ul.role='listbox';ul.tabIndex=-1;ul.innerHTML=DD[id].opts.map(o=>`<li role="option" data-o="${esc(o[0])}" aria-selected="${o[0]===b.dataset.v}">${o[1]}${ic('check')}</li>`).join('');el.append(ul);
 const s=$('[aria-selected=true]',ul)||ul.firstChild;s.classList.add('hov');s.scrollIntoView({block:'nearest'})}
function ddPick(el,li){const id=el.dataset.dd,b=$('button',el),v=li.dataset.o;b.dataset.v=v;$('span',b).textContent=DD[id].opts.find(o=>o[0]===v)[1];ddClose();b.focus();DD[id].on(v)}
document.addEventListener('keydown',e=>{const u=$('.dd ul');if(!u)return;const li=$$('li',u),i=li.findIndex(x=>x.classList.contains('hov'));
 if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();li[i]?.classList.remove('hov');const n=li[(i+(e.key==='ArrowDown'?1:-1)+li.length)%li.length];n.classList.add('hov');n.scrollIntoView({block:'nearest'})}
 else if(e.key==='Enter'||e.key===' '){e.preventDefault();ddPick(u.parentElement,li[i])}else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();const b=$('button',u.parentElement);ddClose();b.focus()}else if(e.key==='Tab')ddClose()},true);

/* ---------- окно ---------- */
const dlg=$('#dlg');$('#dx').innerHTML=ic('x');
const show=(h,c='')=>{dlg.className=c;$('#db').innerHTML=h;if(!dlg.open){dlg.tabIndex=-1;dlg.showModal();dlg.focus({preventScroll:true})}$('#db').scrollTop=0};
function closeD(){if(!dlg.open)return;dlg.close();if(location.hash.startsWith('#vuz-')){quiet=true;location.hash=vtFrom||base}}
$('#dx').addEventListener('click',()=>closeU());dlg.addEventListener('cancel',e=>{e.preventDefault();closeU()});dlg.addEventListener('click',e=>{if(e.target===dlg)closeU()});

/* ---------- шапка, меню, подвал ---------- */
const I2={building:'<path d="M4 21V9l8-5 8 5v12M2.500 21h19M9.500 21v-5h5v5M12 9.500h.01M8 12.500h.01M16 12.500h.01"/>',compass:'<circle cx="12" cy="12" r="8.500"/><path d="m15.500 8.500-2 5-5 2 2-5z"/>',bars:'<path d="M5 20v-5M10 20V10M15 20V6M20 20V3"/>',play2:'<circle cx="12" cy="12" r="8.500"/><path d="m10.200 8.800 5 3.200-5 3.200z"/>',micr:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/>',gear2:'<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',caldot:'<rect x="3.500" y="5" width="17" height="16" rx="3"/><path d="M8 3v4M16 3v4M3.500 10h17M8 14h.01M12 14h.01M16 14h.01M8 17.500h.01M12 17.500h.01"/>'};Object.assign(I,I2);
Object.assign(I,{sort:'<path d="M7 20V4M3.500 7.500 7 4l3.500 3.500M17 4v16M13.500 16.500 17 20l3.500-3.500"/>',info:'<circle cx="12" cy="12" r="8.500"/><path d="M12 11v5M12 8h.01"/>',trash:'<path d="M4 7h16M9.500 7V4.500h5V7M6.500 7l1 13h9l1-13"/>'});
const NAV=[['vuzy','Вузы'],['karta','Карта'],['csca','CSCA'],['hsk','HSK'],['plan','План'],['esse','Эссе']];
const ALL=[['vuzy','Вузы и цены'],['karta','Карта Китая'],['progulki','Прогулки'],['podbor','Мои шансы'],['professii','Профессии'],['granty','Гранты и сроки'],['csca','CSCA'],['hsk','HSK 3.0'],['zhivoi','Живой урок'],['plan','Мой план'],['dialogi','Диалоги'],['esse','Эссе'],['tutory','Помощник'],['gaydy','Гайды']];
function head(){const l=['ru','kk','en'],n=st.fav.length;HTML.lang=st.lang;HTML.dataset.theme=st.theme;$('meta[name=theme-color]').content=st.theme==='dark'?'#09090B':'#FAFAFA';
 $('#hd').innerHTML=`<div class="wrap"><button class="burger" data-do="menu" aria-label="Открыть меню" aria-expanded="false"><i></i></button><a class="logo" href="#home" data-raw>${MARK}Feiluna</a><nav class="nav" aria-label="Разделы">${NAV.map(x=>`<a href="#${x[0]}" data-n="${x[0]}">${x[1]}</a>`).join('')}</nav><div class="rt"><div class="lang" role="group" aria-label="Язык" data-raw>${l.map(x=>`<button data-do="lang:${x}" aria-pressed="${st.lang===x}">${x==='kk'?'KZ':x.toUpperCase()}</button>`).join('')}</div>${dd('cur',Object.entries(CUR).map(([k,v])=>[k,v[0]]),st.cur,v=>{st.cur=v;save();render()},'lite r','Валюта')}<button class="ib" data-do="theme" aria-label="${st.theme==='dark'?'Светлая тема':'Тёмная тема'}">${ic(st.theme==='dark'?'sun':'moon')}</button><a class="ib re" href="#saved" aria-label="Сохранённые вузы">${ic('heart')}${n?`<span class="cnt">${n}</span>`:''}</a>${st.user?`<a class="ib" href="#profile" aria-label="Профиль">${ava()}</a>`:`<a class="btn hlg re" href="#login">Войти</a>`}</div></div>`;
 $('#bn').innerHTML=[['vuzy','cap','Вузы'],['csca','test','CSCA'],['hsk','han','HSK'],['plan','plan','План'],['profile','user','Профиль']].map(x=>`<a href="#${x[0]}" data-n="${x[0]}">${ic(x[1])}<span>${x[2]}</span></a>`).join('');nav()}
const AION=IN||!!SERVER.ai;
const contacts=()=>[['telegram','Telegram',CONTACT.telegram&&'https://t.me/'+CONTACT.telegram],['email','Email',CONTACT.email&&'mailto:'+CONTACT.email],['instagram','Instagram',CONTACT.instagram&&'https://instagram.com/'+CONTACT.instagram],['youtube','YouTube',CONTACT.youtube&&'https://youtube.com/'+CONTACT.youtube]].filter(c=>c[2]);
function foot(){$('#ft').innerHTML=`<div class="wrap"><div class="fg"><div><a class="logo" href="#home" data-raw>${MARK}Feiluna</a><p class="mute sm" style="margin-top:14px;max-width:24em">Помогаем ребятам из СНГ поступить в Китай самостоятельно.</p></div>${[['Поступление',ALL.slice(0,6)],['Подготовка',ALL.slice(6,12)],['О нас',[['about','О проекте'],['gaydy','Гайды'],['voprosy','Вопросы'],['privacy','Конфиденциальность'],['terms','Условия'],['sources','Источники и фото']]]].map(g=>`<div><h3>${g[0]}</h3><ul>${g[1].map(x=>`<li><a href="#${x[0]}">${x[1]}</a></li>`).join('')}</ul></div>`).join('')}${contacts().length?`<div><h3>Контакты</h3><ul>${contacts().map(c=>`<li><a href="${c[2]}" target="_blank" rel="noopener">${c[1]}</a></li>`).join('')}</ul></div>`:''}</div><div class="fb"><span data-raw>© 2026 Feiluna</span><span>Данные собраны: декабрь 2026</span></div></div>`;
 $('#fab').innerHTML=`<button id="up" data-do="up" aria-label="Наверх" hidden>${ic('up')}</button><button data-do="help" class="hlpb" aria-label="Открыть Feiluna AI">${face(34)}<span>Спросить</span></button>`}
const MENU=[['Поступление',[['vuzy','building','Вузы и цены','Каталог, гранты и стоимость'],['karta','pin','Карта Китая','Интерактивная карта вузов'],['granty','caldot','Гранты и сроки','Дедлайны, документы и чек-листы','Важно','#B7791F'],['professii','compass','Профессии','Специальности и предметы','Новое','var(--acc)'],['podbor','bars','Мои шансы','Процент по каждому вузу']]],
 ['Подготовка и язык',[['zhivoi','say','Живой урок','Тьютор объясняет голосом','Новое','var(--acc)'],['csca','test','Тесты CSCA','Математика, физика, химия'],['hsk','book','HSK 3.0','Слова, карточки, грамматика'],['pismo','pen','Письмо и речь','Иероглифы, озвучка, микрофон'],['film','play2','Сцены и диалоги','Китайский в живых ситуациях'],['progulki','eye','Прогулки','Кампусы в фотографиях']]],
 ['Твой план',[['plan','plan','Мой план','Задания на каждый день'],['saved','heart','Мои вузы','Dream, Target, Safety'],['esse','pen','Эссе','Письмо и проверка'],['tutory','cap','Помощник','Вопросы и разговор'],['gaydy','doc','Гайды и памятки','Виза, переезд, первые дни']]]];
function menu(){const m=document.createElement('div');m.className='menu';m.id='menu';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-label','Меню');const n=st.fav.length;
 m.innerHTML=`<div class="in1"><div class="bar"><a class="logo" href="#home" data-raw>${MARK}Feiluna</a><button class="ib" data-do="menuX" aria-label="Закрыть меню">${ic('x')}</button></div><nav>${MENU.map(g=>`<div><h3>${g[0]}</h3>${g[1].map(x=>`<a href="#${x[0]}"><span class="mi">${ic(x[1])}</span><span><b>${x[2]}</b><small>${x[3]}</small></span>${x[4]?`<em style="--c:${x[5]}">${x[4]}</em>`:''}</a>`).join('')}</div>`).join('')}</nav><button class="mai" data-do="ai"><span>Твой ИИ-наставник Feiluna AI готов помочь</span>${panda('front',96)}</button><div class="foot">${st.user?'<a class="btn sml" href="#profile">Профиль</a>':'<a class="btn sml" href="#login">Войти</a>'}<a class="btn s sml" href="#saved">${ic('heart')}<span>Сохранённые</span>${n?` <span data-raw>${n}</span>`:''}</a><div class="lang" data-raw>${['ru','kk','en'].map(x=>`<button data-do="lang:${x}" aria-pressed="${st.lang===x}">${x==='kk'?'KZ':x.toUpperCase()}</button>`).join('')}</div><a class="tl" href="#settings">${ic('gear2')}Настройки</a>${contacts().filter(c=>c[2]).map(c=>`<a class="tl" href="${c[2]}" target="_blank" rel="noopener">${c[1]}</a>`).join('')}</div></div><div class="pic"><img src="img/hero-m.webp" alt=""></div>`;
 document.body.append(m);document.body.style.overflow='hidden';$('.ib',m).focus()}
function menuX(){const m=$('#menu');if(!m)return;mnOut(m);document.body.style.overflow='';$('.burger')?.focus({preventScroll:true})}
function help(){const w=$('#hpw');if(w.firstChild)return w.innerHTML='';w.innerHTML=`<div class="hp" role="dialog" aria-label="Задать вопрос"><h3>Чем помочь?</h3><div style="margin:10px 0 16px">${[0,2,5].map(i=>`<button class="q" data-do="faq:${i}">${FAQ[i][0]}</button>`).join('')}</div>${CONTACT.telegram?`<a class="btn w" href="https://t.me/${CONTACT.telegram}" target="_blank" rel="noopener">Написать в Telegram</a>`:`<form id="askf" novalidate style="display:grid;gap:10px"><textarea class="in" name="q" rows="3" placeholder="Твой вопрос" aria-label="Твой вопрос" style="min-height:90px"></textarea><p class="er" role="alert"></p><button class="btn w">${CONTACT.email?'Отправить':'Скопировать вопрос'}</button>${CONTACT.email?'':'<p class="sm mute">Скопируй вопрос и отправь приёмной комиссии вуза.</p>'}</form>`}</div>`}

/* ---------- общие действия: data-do="имя:аргумент" ---------- */
/* ---------- тяжёлые скрипты: в index.html они помечены type="late" и приходят после первого экрана.
 lateP готово, когда загрузились все. lateOk: какие страницы работают и без них ---------- */
let LTE=!document.querySelector('script[type=late]'),L_=document.querySelector('script[type=map]')?null:window.L,lteR,lteG=0,lesG;const lateP=new Promise(r=>lteR=r),lesS=new Promise(r=>lesG=r);if(LTE)lteR();
/* bootP готово, когда первая страница нарисована: ответ сервера на медленной сети обгонял скрипты */
let bootR;const bootP=new Promise(r=>bootR=r);
const lateOk=h=>/^(|home|kino(-[a-z]+\d?-\d)?|start|login|register|zabyl|kod)$/.test(h)&&st.lang!=='kk';
/* китайский шрифт тяжёлый: приходит после первого экрана, до него иероглифы показывает шрифт телефона */
let zhfD=0;const zhF=()=>{if(zhfD||IN)return;zhfD=1;const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@400;500;600&display=swap';document.head.append(l)};
/* уроки и задачи CSCA (250 КБ) не нужны на главной, в фильмах, на входе и на странице вуза: приходят с первой другой страницей */
const lesLite=h=>/^(|home|kino.*|start|login|register|zabyl|kod|privacy|terms|about|support|vuz-.*|vuzy|prof-.*)$/.test(h);
function lateGo(){zhF();if(lteG||LTE)return lateP;lteG=1;const a=[...document.querySelectorAll('script[type=late]')];let n=a.length;
 const ok=()=>{if(--n)return;LTE=true;lteR()};
 a.forEach(x=>{const go=k=>{const s=document.createElement('script');s.src=x.dataset.src;s.async=false;s.fetchPriority='low';s.onload=ok;/* сеть моргнула: одна повторная попытка */s.onerror=()=>k?ok():setTimeout(()=>go(1),1200);document.head.append(s)};go(0)});return lateP}
/* словарь языка приходит, когда он нужен: на сервере i18n.js разрезан по языкам (server/scripts/copy-site.mjs) */
const dicP={},dicL=l=>l==='ru'||DICT[l]||!window.I18S?Promise.resolve():dicP[l]||(dicP[l]=new Promise(r=>{const s=document.createElement('script');s.src='js/i18n_'+l+'.js'+(window.VER||'');s.onload=r;s.onerror=()=>{delete dicP[l];r()};document.head.append(s)}));
/* перевод условий задач (sol.js) приходит со вторым экраном. До него показываем как есть */
const trE=s=>LTE?trS(s):s;
const ACT={menu,menuX,help,up:()=>scrollTo({top:0,behavior:calm?'auto':'smooth'}),
 lang(l){menuX();st.lang=l;devL(l);delete st.cs.ql;save();const go=()=>{window.onLang?.();head();foot();render()};if((l==='ru'||DICT[l])&&l!=='kk')return go();Promise.all([dicL(l),l==='kk'?lateGo().then(kkAll):0]).then(()=>st.lang===l&&go())},theme(){st.theme=st.theme==='dark'?'light':'dark';save();head();window.mapTheme?.()},
 tip(k,b){const o=$('.tipb');o?.remove();if(o?.dataset.k===k)return;const t=document.createElement('div'),host=b.closest('dialog')||document.body;t.className='tipb';t.dataset.k=k;t.textContent=TIPS[k];t.setAttribute('role','tooltip');host.append(t);const r=b.getBoundingClientRect(),h=host===document.body?{left:-scrollX,top:-scrollY}:host.getBoundingClientRect();t.style.left=Math.max(12,Math.min(r.left-20,innerWidth-t.offsetWidth-12))-h.left+'px';t.style.top=(r.bottom+t.offsetHeight+16>innerHeight?r.top-t.offsetHeight-8:r.bottom+8)-h.top+'px'},
 fav(id){const on=!st.fav.includes(id);st.fav=on?[...st.fav,id]:st.fav.filter(x=>x!==id);if(on&&!st.trk[id])st.trk[id]={s:0};save();head();toast(on?'Вуз сохранён':'Убрали из сохранённых');
  if(!dlg.open&&['saved','profile'].includes(base))return render();$$(`[data-do="fav:${id}"]`).forEach(x=>{x.setAttribute('aria-pressed',on);if(x.classList.contains('btn'))x.textContent=T(on?'Сохранено':'Сохранить')})},
 say(t){say(t)},slow(t){say(t,1)},go(h){location.hash=h},faq(i){$('#hpw').innerHTML='';location.hash='voprosy';setTimeout(()=>{const d=$$('.fq details')[i];if(d)d.open=true},60)},
 share(id){copy(SITE+'#vuz-'+id,'Ссылка на вуз скопирована')}};
document.addEventListener('click',e=>{const li=e.target.closest('.dd li');if(li)return ddPick(li.closest('.dd'),li);const d=e.target.closest('.dd>button');if(d)return ddOpen(d.parentElement);ddClose();
 const b=e.target.closest('[data-do]');if(!b?.dataset.do.startsWith('tip:'))$('.tipb')?.remove();
 if(!e.target.closest('.hp,[data-do=help]')&&$('#hpw').firstChild&&!e.target.closest('dialog'))$('#hpw').innerHTML='';
 if(b){const s=b.dataset.do,i=s.indexOf(':'),n=i<0?s:s.slice(0,i);const go=()=>{if(b.tagName==='A')e.preventDefault();ACT[n](i<0?'':s.slice(i+1),b,e)};if(!LTE&&!/^(lang|theme|menuX?|ck|um|goog|kn(?!f?q)|ls|fs|tip|pw|up$)/.test(n)){if(b.tagName==='A')e.preventDefault();lateGo().then(()=>{if(ACT[n]&&b.isConnected)go()})}else if(ACT[n])go();return}
 const a=e.target.closest('a[href^="#"]');if(a){menuX();if(a.getAttribute('href')===location.hash){e.preventDefault();route()}}});
document.addEventListener('keydown',e=>{if(e.key!=='Escape')return;if($('.tipb'))return $('.tipb').remove();if($('#menu'))menuX();else if($('#hpw').firstChild)$('#hpw').innerHTML='';else if($('#over').firstChild&&!dlg.open)window.overX?.()});
document.addEventListener('keydown',e=>{const m=$('#menu');if(!m||e.key!=='Tab')return;const f=$$('a,button',m),a=document.activeElement;if(e.shiftKey&&a===f[0]){e.preventDefault();f.at(-1).focus()}else if(!e.shiftKey&&a===f.at(-1)){e.preventDefault();f[0].focus()}});
addEventListener('scroll',()=>{$('#hd').classList.toggle('on',scrollY>8);const u=$('#up');if(u)u.hidden=scrollY<900},{passive:true});
/* формы: ошибка под полем, без alert */
const mailOk=s=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s);
const err=(f,n,t)=>{const i=f.elements[n],p=i.closest('.f')?.querySelector('.er')||f.querySelector('.er');p.textContent=T(t);i.setAttribute('aria-invalid',!!t);if(t){i.focus();if(!calm)i.animate?.([0,-7,7,-4,4,0].map(x=>({transform:`translateX(${x}px)`})),320)}return !t};
const FORM={askf(f){const v=f.elements.q.value.trim();if(!err(f,'q',v.length>4?'':'Напиши вопрос'))return;if(CONTACT.email)location.href='mailto:'+CONTACT.email+'?subject=Feiluna&body='+encodeURIComponent(v);else copy(v,'Вопрос скопирован');$('#hpw').innerHTML=''}};
document.addEventListener('submit',e=>{e.preventDefault();FORM[e.target.id]?.(e.target)});
document.addEventListener('input',e=>{const i=e.target;if(i.getAttribute('aria-invalid')==='true'){i.removeAttribute('aria-invalid');const p=i.closest('.f')?.querySelector('.er')||i.form?.querySelector('.er');if(p)p.textContent=''}});
document.addEventListener('error',e=>{const i=e.target;if(i.tagName==='IMG'&&i.closest('.ph'))i.style.visibility='hidden'},true);
/* офлайн-кэш нужен только на своём хостинге */
/* новая версия: страница сама подхватывает её, как только человек ничем не занят. Раньше открытая вкладка жила на старой до ручного обновления */
if(!IN&&'serviceWorker' in navigator&&isSecureContext){const S=navigator.serviceWorker,had=!!S.controller;let nw=0,done=0;
 const busy=()=>G||dlg.open||$('#over')?.firstChild||document.fullscreenElement||location.hash==='#test'||$$('video,audio').some(v=>!v.paused)||/INPUT|TEXTAREA/.test(document.activeElement?.tagName),go=()=>{if(nw&&!done&&!busy()){done=1;location.reload()}};
 S.addEventListener('controllerchange',()=>{if(!had)return;nw=1;if(performance.now()<8000||document.hidden)go()});addEventListener('hashchange',()=>setTimeout(go,0));document.addEventListener('visibilitychange',()=>document.hidden&&go());
 /* копию для работы без сети кладём, когда страница уже готова: раньше она отбирала интернет у первого экрана */
 lateP.then(()=>setTimeout(()=>S.register('sw.js',{updateViaCache:'none'}).then(r=>{const u=()=>r.update().catch(()=>{});setInterval(u,18e5);document.addEventListener('visibilitychange',()=>document.hidden||u())}).catch(()=>{}),had?2500:20000))}
