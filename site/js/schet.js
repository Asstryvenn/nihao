/* ---------- счётчик посещений: страницы, время, нажатия. Без cookie, без имён, без введённого текста ----------
 Каждая загрузка страницы это новый заход со случайным номером в памяти, на устройстве лежит только отметка пути (WK ниже) */
const SC={s:'',q:[],p:'',t:0,ms:0,sc:0,src:'',bad:0};
const scOn=()=>SrvOn&&!IN&&!navigator.webdriver&&!navigator.globalPrivacyControl&&navigator.doNotTrack!=='1'&&!st.sn.noev&&!ME?.admin;
/* личные страницы: пишем, что нажали кнопку, но не её текст */
const SCP=new Set(['profile','settings','admin','ai','esse','dokumenty','saved','login','register','zabyl','kod','start','plan','stats','support','roditeli','podbor']);
const scPg=()=>{const h=location.hash.slice(1);if(base==='page')return location.pathname.replace(/[^\w/-]/g,'').slice(0,80)||'/';return /^(kino|vuz|uni|urok|gayd|zhivoi|opyty|grafy|slova|terminy)-[\w-]{1,60}$/.test(h)?h:/^[\w-]{1,40}$/.test(base)?base:'home'};
{const r='abcdefghijkmnpqrstuvwxyz23456789',a=crypto.getRandomValues(new Uint8Array(14));SC.s=[...a].map(x=>r[x%32]).join('');
 let h='';try{h=document.referrer?new URL(document.referrer).hostname.replace(/^(www|l|lm|m|out)\./,''):''}catch(e){}
 const u=(new URLSearchParams(location.search).get('utm_source')||'').replace(/[^\w.-]/g,''),A=navigator.userAgent;SC.src=(u||(/instagram/i.test(A)?'instagram':/telegram/i.test(A)?'telegram':/tiktok|musical_ly|bytedance/i.test(A)?'tiktok':h&&h!==location.hostname?h:'')).slice(0,40).toLowerCase().replace(/^ig$/,'instagram').replace(/^google\.[a-z.]+$/,'google')}
const scAdd=(k,o={})=>{if(k==='film')SC.fm=1;if(!scOn()||SC.q.length>200)return;SC.q.push({k,p:SC.p||scPg(),at:Date.now(),...o})};
const scTick=()=>{if(SC.t){SC.ms+=Date.now()-SC.t;SC.t=0}if(!document.hidden)SC.t=Date.now()};
const scEnd=()=>{scTick();if(SC.p&&SC.ms>400)scAdd('time',{ms:SC.ms,sc:SC.sc});SC.ms=0;SC.sc=0};
const scDep=()=>{const H=document.documentElement;SC.sc=Math.max(SC.sc,Math.min(100,Math.round((scrollY+innerHeight)/Math.max(1,H.scrollHeight)*100)))};
const scView=()=>{const p=scPg();if(p===SC.p)return;scEnd();SC.p=p;scAdd('view');setTimeout(scDep,600)};
const scSend=()=>{if(!SC.q.length)return;if(!scOn()||SC.bad>4){SC.q=[];return}const n=Date.now(),e=SC.q.splice(0,60).map(({at,...x})=>({...x,t:n-at})),b=JSON.stringify({s:SC.s,src:SC.src,lang:st.lang,acc:!!st.user?.email,e});
 try{if(!navigator.sendBeacon(SERVER.api+'/ev',new Blob([b],{type:'application/json'})))SC.bad++}catch(x){SC.bad++}};
const scTxt=e=>{if(SCP.has(base)||e.closest('#sbr .sbu,.umn,#chat,.cht,.drw .cme,[contenteditable]'))return '';return (e.getAttribute('aria-label')||e.innerText||e.textContent||'').replace(/\s+/g,' ').trim().slice(0,60)};
document.addEventListener('click',e=>{const b=e.target.closest?.('button,a[href],[role=tab],summary');if(!b)return;const h=b.getAttribute('href')||'',d=b.dataset.do||'';
 const a=d?(SCP.has(base)?d.split(':')[0]:d):h?h[0]==='#'?h:(()=>{try{const u=new URL(h,location.href);return u.host===location.host?u.pathname:/^https?:$/.test(u.protocol)?u.hostname:u.protocol}catch(x){return ''}})():b.tagName.toLowerCase();
 scAdd('tap',{a:a.slice(0,60),l:scTxt(b)})},true);
/* фильмы: что именно открыли */
{const y=ACT.kny,o=ACT.kno;ACT.kny=v=>{const x=KN.y.find(z=>z.v===v);scAdd('film',{a:v,l:x?.t[1]||v});return y(v)};ACT.kno=i=>{scAdd('film',{a:'o-'+KN.o[+i].k,l:KN.o[+i].t[1]});return o(i)}}
{const a=AFTER.kino;AFTER.kino=()=>{a?.();if(kn)$('#knv')?.addEventListener('play',()=>scAdd('film',{a:kn?.k||'',l:kn?KN.f[kn.k.replace(/-\d$/,'')]?.t[1]:''}),{once:true})}}
/* путь нового человека: зашёл, сделал первое дело, завёл аккаунт, вернулся в другой день. Каждая отметка уходит один раз.
 В браузере лежит только день первого захода и откуда он был. С аккаунтом это не связано. Кто был здесь до версии 56, не считается */
const WK='fl-way',wyG=()=>{try{return JSON.parse(localStorage.getItem(WK)||'null')}catch(e){return null}},wyS=o=>{try{localStorage.setItem(WK,JSON.stringify(o))}catch(e){}};
const wyGo=()=>{if(!scOn())return;let w=wyG();const m=k=>{w[k]=1;wyS(w);scAdd('tap',{a:'fl:'+k,l:w.s||''})};
 if(!w){w=window.NV?{d:day(),s:SC.src}:{old:1};wyS(w);if(!w.old)m('new')}
 if(w.old||!w.new)return;if(!w.act&&(rtQ||SC.fm))m('act');if(!w.reg&&ME?.fresh)m('reg');if(!w.back&&w.d!==day())m('back')};
setTimeout(wyGo,900);setInterval(wyGo,4000);
addEventListener('scroll',()=>{clearTimeout(SC.st);SC.st=setTimeout(scDep,200)},{passive:true});
addEventListener('error',e=>{if(e.message&&SC.er!==e.message){SC.er=e.message;scAdd('err',{l:e.message.slice(0,60),a:String(e.filename||'').split('/').pop().split('?')[0].slice(0,40)})}});
addEventListener('hashchange',()=>setTimeout(scView,80));
document.addEventListener('visibilitychange',()=>{if(document.hidden){scEnd();scSend()}else SC.t=Date.now()});
addEventListener('pagehide',()=>{scEnd();scSend()});
setInterval(scSend,8000);
setTimeout(()=>{SC.t=document.hidden?0:Date.now();scView()},400);
/* выключить счётчик для себя: кнопка в политике */
const scBt=()=>`<button class="btn s sml" data-do="scoff">${st.sn.noev?L('Count my visits again','Снова считать мои посещения','Кіруімді қайта санау'):L('Do not count my visits','Не считать мои посещения','Менің кіруімді санамау')}</button>`;
ACT.scoff=()=>{st.sn.noev=st.sn.noev?0:1;if(st.sn.noev)wyS({old:1});SC.q=[];save();render(1);toast(st.sn.noev?L('We no longer count your visits','Твои посещения больше не считаем','Кіруіңді енді санамаймыз'):L('Counting is on','Счётчик включён','Санау қосылды'))};
