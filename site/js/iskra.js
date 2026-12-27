/* ---------- живые мелочи: огонёк серии, искры, волна от нажатия, иконки, мышка ----------
   Двигаем только transform и opacity. Если в системе выключены анимации (calm), всё стоит, но работает */
const SPR=CSS.supports('transition-timing-function','linear(0,1)')?'linear(0,.009,.035 2.1%,.141,.281 6.7%,.723 12.9%,.938 16.7%,1.017,1.077,1.121,1.149 24.3%,1.159,1.163,1.161,1.154 29.9%,1.129 32.8%,1.051 39.6%,1.017 43.1%,.991,.977 51%,.974 53.8%,.975 57.1%,.997 69.8%,1.003 76.9%,1.004 83.8%,1)':'cubic-bezier(.34,1.56,.64,1)';
const STAR4='<svg viewBox="0 0 24 24"><path d="M12 0c1.100 7.600 4.400 10.900 12 12-7.600 1.100-10.900 4.400-12 12-1.100-7.600-4.400-10.900-12-12C7.600 10.900 10.900 7.600 12 0z"/></svg>';
const an=(e,k,o)=>calm||!e?null:e.animate(k,{easing:MZ,...o});

/* ----- искры и круг: из точки x,y ----- */
function sparks(x,y,{n=10,r=46,ring=1,box=document.body,s=1}={}){if(calm)return;const b=document.createElement('div');b.className='iskr';b.style.left=x+'px';b.style.top=y+'px';let h=ring?'<u></u>':'';for(let i=0;i<n;i++)h+=i%3?'<i></i>':`<b>${STAR4}</b>`;b.innerHTML=h;box.append(b);if(box!==document.body){const q=b.getBoundingClientRect();b.style.left=2*x-q.left+'px';b.style.top=2*y-q.top+'px'}
 [...b.children].forEach((e,i)=>{if(e.tagName==='U')return an(e,[{transform:'scale(.2)',opacity:.7},{transform:`scale(${r/22})`,opacity:0}],{duration:520,fill:'both'});
  const a=i/n*6.283+Math.random()*.5,d=r*(.62+Math.random()*.6),z=(.55+Math.random()*.7)*s,X=Math.cos(a)*d,Y=Math.sin(a)*d;an(e,[{transform:`translate(0,0) scale(${z*.4})`,opacity:1},{transform:`translate(${X}px,${Y}px) scale(${z}) rotate(${90+Math.random()*120}deg)`,opacity:1,offset:.45},{transform:`translate(${X*1.12}px,${Y*1.12+16}px) scale(0) rotate(240deg)`,opacity:0}],{duration:560+Math.random()*320,easing:'cubic-bezier(.12,.7,.3,1)',fill:'both'})});setTimeout(()=>b.remove(),950)}
const spAt=(e,o)=>{if(!e?.isConnected)return;const r=e.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>innerHeight)return;sparks(r.left+r.width/2,r.top+r.height/2,{box:e.closest('dialog')||document.body,...o})};
boom=el=>{if(calm||!el)return;spAt(el,{n:22,r:130,s:1.5});setTimeout(()=>spAt(el,{n:12,r:78,ring:0,s:1.1}),110)};

/* ----- огонёк ----- */
document.body.insertAdjacentHTML('beforeend','<svg id="flg" width="0" height="0" aria-hidden="true"><defs><linearGradient id="fg1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--fl1)"/><stop offset="1" stop-color="var(--fl2)"/></linearGradient><linearGradient id="fg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--fl3)"/><stop offset="1" stop-color="var(--fl4)"/></linearGradient></defs></svg>');
const flam=(k='on',c='')=>`<svg class="flam ${k} ${c}" viewBox="0 0 48 60" aria-hidden="true"><path class="f1" d="M25 2c1.500 10 8 14.500 12.500 21.500C41 29 43 33.500 43 39c0 11-8.500 19-19 19S5 50 5 39.500C5 32 8.500 27.500 11 23c.8 3.500 2.500 6 5 7.500C15.500 19 19 9.500 25 2z"/><path class="f2" d="M25 22c1 6 10 9.500 10 19 0 8-5 13.500-11 13.500S13 49.500 13 42.500c0-4.500 2-7.500 4-9.500.8 2 1.800 3.200 3.500 4C20.500 31 22 26 25 22z"/><path class="f3" d="M24.500 36c.8 3.500 5 5.500 5 10.500 0 4.200-2.500 7-5.500 7s-5.500-2.600-5.500-6.300c0-4.700 4.200-6.700 6-11.200z"/></svg>`;
/* on: сегодня занимался. em: серия жива, но сегодня ещё не занимался. of: серии нет */
const flDay=()=>st.prep.days.includes(day()),flK9=()=>flDay()?'on':streak()?'em':'of';
const flW=n=>L(n===1?'day in a row':'days in a row',plural(n,'день подряд','дня подряд','дней подряд'),'күн қатарынан');
const flT=()=>{const n=streak();return `${L('Streak','Серия','Серия')}: ${n} ${flW(n)}`};
/* зажечь: искра, рост, круг */
const flFire=(e,o={})=>{if(!e)return;e.classList.remove('em','of');e.classList.add('on');if(calm)return;an(e,[{transform:'scale(.1,.05)',opacity:0},{transform:'scale(.75,1.25)',opacity:1,offset:.22},{transform:'none'}],{duration:760,easing:SPR});setTimeout(()=>spAt(e,{n:o.n||12,r:o.r||40}),130)};
/* пыхнуть: огонь тянется вверх и садится обратно */
const flPuff=e=>an(e,[{transform:'none'},{transform:'scale(1.16,.8)',offset:.14},{transform:'scale(.86,1.24)',offset:.36},{transform:'none'}],{duration:620,easing:'cubic-bezier(.3,.1,.3,1)'});
/* цифра прокручивается, как на табло */
const rollN=(e,a,b)=>{if(!e)return;if(calm||a===b){e.textContent=b;return}e.innerHTML=`<span class="rol"><i aria-hidden="true">${a}</i><i>${b}</i></span>`;const [x,y]=$$('i',e),u=a<b?1:-1;an(x,[{transform:'none',opacity:1},{transform:`translateY(${-90*u}%)`,opacity:0}],{duration:460,fill:'both'});an(y,[{transform:`translateY(${90*u}%)`,opacity:0},{transform:'none',opacity:1}],{duration:640,easing:SPR,fill:'both'}).onfinish=()=>{if(e.isConnected)e.textContent=b}};

const FLM=[3,7,14,30,50,100,200,365],fd=document.createElement('dialog');fd.id='fld';fd.setAttribute('data-raw','');document.body.append(fd);
const flBest=()=>{const d=[...st.prep.days].sort();let m=0,c=0,p='';for(const x of d){c=p&&addDays(p,1)===x?c+1:1;m=Math.max(m,c);p=x}return m};
const flX=()=>{if(!fd.open)return;const f=()=>{fd.close();fd.innerHTML=''},a=an(fd,[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(10px) scale(.97)'}],{duration:170,fill:'forwards'});if(a)a.finished.then(()=>{f();a.cancel()},f);else f()};
fd.addEventListener('click',e=>{if(e.target===fd)flX()});fd.addEventListener('cancel',e=>{e.preventDefault();flX()});addEventListener('hashchange',()=>{if(fd.open){fd.close();fd.innerHTML=''}});
Object.assign(ACT,{flx:flX,flgo(){fd.close();fd.innerHTML='';ACT.today('')},
 flame(_,b){const n=streak(),k=flK9(),on=k==='on',mo=FLM.find(x=>x>n)||n+100,pv=FLM.filter(x=>x<=n).at(-1)||0,w=(new Date().getDay()+6)%7,mon=addDays(day(),-w),wd={en:['Mo','Tu','We','Th','Fr','Sa','Su'],ru:['Пн','Вт','Ср','Чт','Пт','Сб','Вс'],kk:['Дс','Сс','Ср','Бс','Жм','Сн','Жк']}[st.lang],bs=flBest();
  if(b)flPuff($('.flam',b));
  fd.setAttribute('aria-label',flT());fd.innerHTML=`<button class="ib flcl" data-do="flx" aria-label="${L('Close','Закрыть','Жабу')}">${ic('x')}</button><button class="flbg ${k}" data-do="flt" aria-label="${L('Touch the flame','Тронуть огонёк','Отты түрту')}"><u></u>${flam(k)}</button>
  <h2><b class="fln">${n}</b> ${flW(n)}</h2><p>${on?L('Today is counted','Сегодня уже засчитано','Бүгін есептелді'):n?L('Solve one problem to keep the flame','Реши одну задачу, чтобы огонёк не погас','От сөнбеуі үшін бір есеп шығар'):L('Solve one problem to light the flame','Реши одну задачу и зажги огонёк','Бір есеп шығарып, отты жақ')}</p>
  <ol class="flw">${wd.map((x,i)=>{const d=addDays(mon,i),y=st.prep.days.includes(d);return `<li class="${y?'y':''} ${i===w?'t':''} ${i>w?'z':''}"><span>${flam(y?'on':'of')}</span><small>${x}</small></li>`}).join('')}</ol>
  <div class="flp"><span><b>${n}</b><b>${mo}</b></span><span class="pbar"><i style="width:${Math.max(3,(n-pv)/(mo-pv)*100)}%"></i></span><small>${L(`${mo-n} more ${mo-n===1?'day':'days'} to reach ${mo}`,`До ${mo} подряд осталось ${mo-n} ${plural(mo-n,'день','дня','дней')}`,`Қатарынан ${mo} күнге дейін ${mo-n} күн қалды`)}${bs>n?`. ${L('Best','Рекорд','Рекорд')}: ${bs}`:''}</small></div>
  <button class="btn w big" data-do="${on?'flx':'flgo'}">${on?L('Good','Отлично','Тамаша'):L('Study today','Учиться сегодня','Бүгін оқу')}</button>`;
  fd.showModal();const F=$('.flbg .flam',fd);an(fd,[{opacity:0,transform:'translateY(26px) scale(.94)'},{opacity:1,transform:'none'}],{duration:560,easing:SPR});
  if(calm)return;const N=$('.fln',fd);
  if(on){F.style.opacity=0;N.textContent=Math.max(0,n-1);setTimeout(()=>{if(!F.isConnected)return;F.style.opacity='';flFire(F,{n:20,r:104});rollN(N,Math.max(0,n-1),n)},240)}
  $$('.flw .flam',fd).forEach((e,i)=>{if(e.classList.contains('on'))an(e,[{transform:'scale(0)',opacity:0},{transform:'none',opacity:1}],{duration:620,delay:420+i*80,easing:SPR,fill:'backwards'})});
  an($('.flp i',fd),[{transform:'scaleX(0)'},{transform:'none'}],{duration:900,delay:500,fill:'backwards'})},
 /* огонёк можно трогать */
 flt(_,b){const f=$('.flam',b),k=flK9();flPuff(f);if(k!=='of')spAt(f,{n:k==='on'?14:5,r:k==='on'?96:54,ring:k==='on'});navigator.vibrate?.(8)}});

/* маленький огонёк в меню, в шапке телефона и на карточках */
const flBt=()=>`<button class="flb" data-do="flame" data-raw aria-label="${flT()}" title="${flT()}">${flam(flK9())}<b>${streak()}</b></button>`;
const flSync=()=>{if(!document.body.classList.contains('app'))return;for(const q of ['#sbr .sbf','#hd .rt']){const p=$(q);if(!p)continue;const o=$('.flb',p),k=flK9(),n=streak();if(!o){$('[data-do=theme]',p)?.insertAdjacentHTML('beforebegin',flBt());continue}
 const f=$('.flam',o),b=$('b',o);if(!f.classList.contains(k)&&k!=='on')f.setAttribute('class','flam '+k);if(k==='on'&&!f.classList.contains('on'))flFire(f,{r:34});if(b.textContent!==String(n)&&!$('.rol',b))rollN(b,+b.textContent,n);o.setAttribute('aria-label',flT());o.title=flT()}
 $$('.kfl').forEach(e=>{const f=$('.flam',e),b=$('b',e),n=streak();if(flK9()==='on'&&!f.classList.contains('on')){flFire(f,{r:40});rollN(b,+b.textContent,n);$('span:not(.rol)',e).textContent=flW(n)}})};
{const h0=head;head=function(...a){const r=h0(...a);flSync();return r}}
/* плитка «дней подряд» становится кнопкой с огоньком */
const flTile=(root,sel)=>{const e=$(sel,root);if(!e||$('.flam',e))return;e.classList.add('kfl');const s=$('span',e);s.textContent=flW(streak());e.insertAdjacentHTML('beforeend',`<button class="flz" data-do="flame" aria-label="${flT()}">${flam(flK9())}</button>`)};
/* первое занятие за день зажигает огонёк */
{const a0=addXP;addXP=function(n,t,el){const had=flDay();a0(n,t,el);if(el&&n>4)setTimeout(()=>spAt($$('.fly').at(-1),{n:8,r:44,ring:0}),60);if(!had&&flDay())flNew()}}
let flN=0;const flNew=()=>{flN=1;setTimeout(()=>{if(!flN)return;if(kqR||$('#over .go')){flSync();return}flN=0;flSync();const d=toast(flT(),'ok');if(d){d.querySelector('svg').outerHTML=flam('of','sm');setTimeout(()=>flFire($('.flam',d),{r:30}),180)}},120)};

/* ----- волна света от точки нажатия ----- */
const RPL='.btn,.ops button,.g4s a,.jmp a,.opc,.sq,.kqu li>button,.kqtk button,.kqpr button,.anq button,.pbv button,.dkr,.kqe,.goog,.mng a';
if(!calm)document.addEventListener('pointerdown',e=>{const b=e.target.closest?.(RPL);if(!b||b.disabled||e.button)return;const r=b.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top,R=Math.hypot(Math.max(x,r.width-x),Math.max(y,r.height-y));if(getComputedStyle(b).position==='static')b.style.position='relative';
 const w=document.createElement('i');w.className='rpl';w.innerHTML='<u></u>';const u=w.firstChild;u.style.cssText=`left:${x-R}px;top:${y-R}px;width:${2*R}px;height:${2*R}px`;b.append(w);an(u,[{transform:'scale(0)',opacity:1},{transform:'scale(1)',opacity:0}],{duration:620,easing:'cubic-bezier(.2,.6,.3,1)',fill:'both'}).onfinish=()=>w.remove()},{passive:true});

/* ----- верно и неверно: искры у галочки, строка качает головой ----- */
const ansFx=root=>{const ok=$('.ops .ok',root),no=$('.ops .no',root);if(no){an(no,[{transform:'none'},{transform:'translateX(-7px)'},{transform:'translateX(6px)'},{transform:'translateX(-4px)'},{transform:'translateX(2px)'},{transform:'none'}],{duration:380,easing:'ease-out'});navigator.vibrate?.(30)}
 if(ok){an(ok,[{transform:'none'},{transform:'scale(1.022)',offset:.3},{transform:'none'}],{duration:480,delay:no?160:0});const g=$('.abc .ic',ok);an(g,[{transform:'scale(0) rotate(-70deg)'},{transform:'none'}],{duration:640,delay:no?160:0,easing:SPR,fill:'backwards'});if(!no){spAt($('.abc',ok)||ok,{n:10,r:40});navigator.vibrate?.(8)}}};
{const a0=ACT.ans;ACT.ans=(...a)=>{const was=$('#over .ops .ok'),r=a0(...a);if(!was)ansFx($('#over'));return r}}
/* в уроке: серия верных ответов разгорается, сердце бьётся, когда теряешь */
let cbN=0;const cbSync=()=>{const h=$('#kqhp');if(!h||!kqR)return;const n=kqR.cb;let c=$('#kqsr');if(n>2){if(!c){h.insertAdjacentHTML('beforebegin',`<span class="kqsr" id="kqsr" role="status">${flam('on')}<b>${n}</b></span>`);c=$('#kqsr');flFire($('.flam',c),{r:34})}else if(cbN!==n){rollN($('b',c),n-1,n);flPuff($('.flam',c))}c.style.setProperty('--z',Math.min(1.3,1+n*.03))}else if(c&&cbN>2){c.id='';const a=an(c,[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-14px) scale(.5)'}],{duration:320,fill:'forwards'});a?a.onfinish=()=>c.remove():c.remove()}cbN=n};
{const r0=kqRes;kqRes=function(ok){const h=kqR.h;r0(ok);ansFx($('#kqb'));cbSync();if(!$('#kqb .ops .ok')&&ok)spAt($('#kqb :is(.kqln,#kqin,.kqpr)'),{n:12,r:60});if(kqR.h<h){const e=$('#kqhp .ic');an(e,[{transform:'none'},{transform:'scale(1.45) rotate(-14deg)',offset:.25},{transform:'scale(.7) rotate(10deg)',offset:.55},{transform:'none'}],{duration:560});spAt(e,{n:6,r:26,ring:0,s:.8})}};
 const d0=kqDraw;kqDraw=function(...a){const r=d0(...a);if(kqR&&!kqR.end)cbSync();return r}}
/* конец урока: звёзды по одной, цифры досчитывают, огонёк серии */
let fiN='';
{const e0=kqEnd;kqEnd=function(){const r=kqR;if(!r||r.end)return e0();const wasD=flDay();e0();fiN=r.n.id||'';const f=$('#kqb .fin');if(!f)return;$('#kqsr')?.remove();$$('.kqs i',f).forEach((e,i)=>{if(!e.classList.contains('on'))return;an(e,[{transform:'scale(0) rotate(-90deg)',opacity:0},{transform:'none',opacity:1}],{duration:700,delay:260+i*170,easing:SPR,fill:'backwards'});if(!calm)setTimeout(()=>spAt(e,{n:7,r:34}),380+i*170)});
 numIn(f,'.st3 .num');const n=streak(),nw=flN||!wasD;flN=0;f.insertAdjacentHTML('beforeend',`<button class="flr" data-do="flame">${flam(nw&&!calm?'of':'on')}<b>${n}</b><span>${flW(n)}</span></button>`);$$('p.mute',f).forEach(p=>{if(p.textContent.startsWith(L('Day streak','Дней подряд','Күн қатарынан')))p.remove()});
 if(nw&&!calm)setTimeout(()=>{flFire($('.flr .flam',f),{n:16,r:54});rollN($('.flr b',f),n-1,n)},900)}}

/* ----- сердечко «сохранить» ----- */
{const f0=ACT.fav;ACT.fav=function(id,b){const add=!st.fav.includes(id),r=f0(id,b);if(add&&!calm)setTimeout(()=>{const e=b?.isConnected?b:$(`[data-do="fav:${CSS.escape(id)}"]`),s=e&&$('.ic',e);if(!s)return;an(s,[{transform:'scale(.3)'},{transform:'none'}],{duration:700,easing:SPR});spAt(s,{n:9,r:32})},20);return r}}

/* ----- тема меняется кругом от кнопки ----- */
{const t0=ACT.theme;let bz=0;ACT.theme=function(a,b){if(calm||!b?.getBoundingClientRect||bz)return t0(a,b);bz=1;const r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,R=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y)),d=document.createElement('div');d.className='thc';d.style.cssText=`left:${x-R}px;top:${y-R}px;width:${2*R}px;height:${2*R}px;background:${st.theme==='dark'?'#F7FAFF':'#0A0D15'}`;document.body.append(d);
 const end=()=>{t0(a,b);const o=an(d,[{opacity:1},{opacity:0}],{duration:320,easing:'ease-out',fill:'forwards'});o.onfinish=()=>d.remove();setTimeout(()=>d.remove(),600);bz=0};let dn=0;const go=()=>{if(!dn){dn=1;end()}};an(d,[{transform:'scale(0)'},{transform:'scale(1)'}],{duration:440,easing:'cubic-bezier(.4,0,.2,1)',fill:'both'}).onfinish=go;setTimeout(go,620)}}

/* ----- страница собирается сверху вниз, полосы наполняются, строка меню переезжает ----- */
let nvY=null;const nvGo=()=>{const a=$('#sbr nav a[aria-current]');if(!a){nvY=null;return}const y=a.offsetTop,h=a.offsetHeight;if(nvY!=null&&nvY!==y&&!calm)a.animate([{transform:`translateY(${nvY-y}px)`},{transform:'none'}],{duration:380,easing:MZ,pseudoElement:'::before'});nvY=y};
{const r0=render;render=function(keep){const r=r0(keep);nvGo();if(document.body.classList.contains('app')&&!calm){const W=$('#main .wrap');if(!keep&&W){const k=[...W.children].filter(e=>{const q=e.getBoundingClientRect();return q.height&&q.top<innerHeight&&getComputedStyle(e).position!=='sticky'}).slice(0,9);k.forEach((e,i)=>an(e,[{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:520,delay:i*45,fill:'backwards'}));
  $$('.pbar>i,.xpb>i',W).slice(0,40).forEach((e,i)=>{if(e.getBoundingClientRect().top<innerHeight)an(e,[{transform:'scaleX(0)'},{transform:'none'}],{duration:820,delay:160+Math.min(i,10)*50,fill:'backwards'})})}}return r}}
for(const [v,f] of [['dash',()=>flTile($('#main'),'.kpi>div:nth-child(3)')],['kurs',()=>{flTile($('#main'),'.kqk>div:first-child');numIn($('#main'),'.kqk b');
 /* только что пройденный урок загорается на пути, следующий подпрыгивает */
 if(!fiN||!KD)return;const U=kqU();U.some((u,ui)=>u.n.some((n,i)=>{if(n.id!==fiN)return;const b=$(`[data-do="kqn:${ui}:${i}"]`);fiN='';if(!b)return 1;an(b,[{transform:'scale(.6)'},{transform:'none'}],{duration:760,easing:SPR});setTimeout(()=>spAt(b,{n:16,r:78}),140);$$('.kqs .on',b.parentNode).forEach((e,j)=>an(e,[{transform:'scale(0)'},{transform:'none'}],{duration:560,delay:260+j*110,easing:SPR,fill:'backwards'}));an($('.kqm .cur>button'),[{transform:'scale(.7)'},{transform:'none'}],{duration:760,delay:520,easing:SPR,fill:'backwards'});return 1}))}]]){const a0=AFTER[v];AFTER[v]=function(...a){const r=a0?.(...a);f();return r}}

/* ----- мышка: сам курсор это картинка системы, она не отстаёт. За ней летает звёздочка ----- */
if(!calm&&matchMedia('(hover:hover) and (pointer:fine)').matches){const c=document.createElement('div');c.id='cst';c.setAttribute('aria-hidden','true');c.setAttribute('popover','manual');c.innerHTML=`<u></u><b>${STAR4}</b>`;document.body.append(c);
 const S=$('b',c),U=$('u',c),PL=Array.from({length:10},()=>{const i=document.createElement('i');i.innerHTML=STAR4;c.append(i);return i}),CL='a[href],button:not(:disabled),summary,label,select,[data-do],[role=button],[role=tab],.ball,input:is([type=checkbox],[type=radio],[type=range])',TX='input:not([type=checkbox],[type=radio],[type=range]),textarea,[contenteditable=true],iframe';
 let mx=-99,my=-99,x=-99,y=-99,vx=0,vy=0,rt=0,z=1,tz=1,on=0,raf=0,t0=0,hv=0,dn=0,tx=0,lx=0,ly=0,pi=0,idl=0,ob=0,top=0,mt=0;
 const up9=()=>{try{if(c.matches(':popover-open'))c.hidePopover();c.showPopover()}catch(e){c.removeAttribute('popover')}},ping=(r,o=.55)=>an(U,[{transform:`translate(${mx+6}px,${my+6}px) scale(.3)`,opacity:o},{transform:`translate(${mx+6}px,${my+6}px) scale(${r})`,opacity:0}],{duration:460,fill:'both'});
 const go=()=>{if(!raf&&!document.hidden){t0=0;raf=requestAnimationFrame(tk)}};
 /* звёздочка догоняет пружиной, а когда мышка стоит, один раз облетает её и засыпает */
 const tk=t=>{raf=0;const d=t0?Math.min(.032,(t-t0)/1e3):.016;t0=t;let ox=17,oy=19;if(ob>0){ob=Math.max(0,ob-d/1.5);const a=.84+(1-(ob<.5?2*ob*ob:1-(2-2*ob)**2/2))*6.283;ox=6+20*Math.cos(a);oy=6+20*Math.sin(a)}
  const gx=mx+ox,gy=my+oy;vx+=((gx-x)*210-vx*21)*d;vy+=((gy-y)*210-vy*21)*d;x+=vx*d;y+=vy*d;const sp=Math.hypot(vx,vy);tz=dn?.55:hv?1.5:1;z+=(tz-z)*Math.min(1,d*14);rt+=(vx*.35+(hv?170*Math.max(0,1-(t-mt)/2600):0)+(ob?200:0))*d;S.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${rt.toFixed(1)}deg) scale(${z.toFixed(3)})`;
  if(sp>620&&Math.hypot(x-lx,y-ly)>30){lx=x;ly=y;const e=PL[pi=(pi+1)%10],q=.35+Math.random()*.3;an(e,[{transform:`translate(${x}px,${y}px) scale(${q})`,opacity:.8},{transform:`translate(${x-vx*.03}px,${y-vy*.03+12}px) scale(0) rotate(120deg)`,opacity:0}],{duration:560,fill:'both'})}
  if(sp>4||Math.abs(tz-z)>.01||hv&&t-mt<2600||ob||Math.hypot(gx-x,gy-y)>.4)raf=requestAnimationFrame(tk)};
 const see=v=>{if(on===v)return;on=v;if(v){x=mx+17;y=my+19;vx=vy=0;if(!top){up9();top=1}}c.classList.toggle('on',!!v)};
 addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return see(0);mx=e.clientX;my=e.clientY;mt=performance.now();if(!tx)see(1);clearTimeout(idl);if(ob)ob=0;idl=setTimeout(()=>{if(!hv&&!tx&&on){ob=1;go()}},1600);go()},{passive:true});
 document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;mx=e.clientX;my=e.clientY;const m=!!(dlg.open||fd.open);if(m!==!!(top-1)&&top){top=m?2:1;up9()}const q=e.target.closest?.(TX),k=!q&&e.target.closest?.(CL);tx=q?1:0;see(tx?0:1);if(k&&k!==hv)ping(1.15,.4);hv=k||0;go()},{passive:true});
 document.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;dn=1;document.documentElement.classList.add('mdn');ping(1.9);go()},{passive:true,capture:true});
 for(const n of ['pointerup','pointercancel','dragend'])addEventListener(n,()=>{if(!dn)return;dn=0;document.documentElement.classList.remove('mdn');go()},{passive:true,capture:true});
 document.documentElement.addEventListener('pointerleave',()=>{see(0);clearTimeout(idl)});addEventListener('blur',()=>see(0))}
