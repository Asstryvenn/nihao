/* ---------- микродвижения: меню слева, нажатие, счётчики, раскрытие, сортировка, перетаскивание, возврат ----------
   Каждое движение начинается с того места, где элемент сейчас стоит, поэтому его можно перебить в любой момент */
Object.assign(I,{grip:'<path d="M9 6.500h.01M9 12h.01M9 17.500h.01M15 6.500h.01M15 12h.01M15 17.500h.01"/>'});
const MZ='cubic-bezier(.22,1,.36,1)',finePt=matchMedia('(hover:hover) and (pointer:fine)');

/* ----- боковое меню убирается и возвращается ----- */
document.body.insertAdjacentHTML('beforeend','<button class="sbo" id="sbo" data-do="sbx" data-raw></button>');
const sbHid=()=>!!st.sn.sbh;
function sbSet(){document.body.classList.toggle('sbh',sbHid());const t=L('Open menu','Открыть меню','Мәзірді ашу'),o=$('#sbo');o.setAttribute('aria-label',t);o.innerHTML=ic('pane')+`<span aria-hidden="true">${L('Menu','Меню','Мәзір')}</span>`;const s=$('#sbr'),on=document.body.classList.contains('app');s.inert=on&&sbHid()&&innerWidth>999;o.inert=!sbHid()}
{const s0=side2;side2=function(){s0();const l=$('#sbr>.logo');if(l){const h=document.createElement('div');h.className='sbt9';l.replaceWith(h);h.append(l);const t=L('Hide menu','Убрать меню','Мәзірді жасыру');h.insertAdjacentHTML('beforeend',`<button class="ib" data-do="sbx" data-raw aria-label="${t}" title="${t}">${ic('pane')}</button>`)}sbSet()}}
let sbA=null;
ACT.sbx=()=>{const m=$('#main'),c=()=>{const r=m.getBoundingClientRect();return r.left+r.width/2},a=c();sbA?.cancel();st.sn.sbh=sbHid()?0:1;save();sbSet();const d=a-c();
 if(!calm&&d)sbA=m.animate([{transform:`translateX(${d}px)`},{transform:'none'}],{duration:340,easing:MZ});
 dispatchEvent(new Event('resize'));setTimeout(()=>$(sbHid()?'#sbo':'#sbr [data-do=sbx]')?.focus({preventScroll:true}),30)};

/* ----- цифры досчитывают до нового значения ----- */
const NUM={};
const numIn=(root,sel)=>{if(calm)return;$$(sel,root).forEach((e,i)=>{if(e.children.length)return;const m=e.textContent.match(/^(\D*)(\d+)(\D*)$/);if(!m)return;const n=+m[2],k=base+sel+i,p=NUM[k]??0;NUM[k]=n;if(p===n||n<2)return;const t0=performance.now(),f=t=>{if(!e.isConnected)return;const q=Math.min(1,(t-t0)/700);e.textContent=m[1]+Math.round(p+(n-p)*(1-(1-q)**4))+m[3];if(q<1)requestAnimationFrame(f)};e.textContent=m[1]+p+m[3];requestAnimationFrame(f)})};

/* ----- карточки едут на новые места, а не прыгают ----- */
const flA=(box,sel,key)=>{const b=typeof box==='string'?$(box):box,m=new Map();if(b&&!calm)$$(sel,b).forEach(e=>{const r=e.getBoundingClientRect();if(r.bottom>-200&&r.top<innerHeight+400)m.set(key(e),r)});return m};
const flB=(box,sel,key,m,skip)=>{const b=typeof box==='string'?$(box):box;if(!b||calm||!m.size)return;$$(sel,b).forEach(e=>{const a=m.get(key(e)),r=e.getBoundingClientRect();if(r.top>innerHeight+200||key(e)===skip)return;if(a){const x=a.left-r.left,y=a.top-r.top;if(Math.abs(x)+Math.abs(y)>1)e.animate([{transform:`translate(${x}px,${y}px)`},{transform:'none'}],{duration:360,easing:MZ})}else e.animate([{opacity:0,transform:'scale(.97)'},{opacity:1,transform:'none'}],{duration:260,easing:MZ})})};
const flK=e=>(e.matches('a')?e:$('a[href^="#vuz-"]',e))?.getAttribute('href')||'';
{const l0=list;list=function(){const s='.cards>*',m=flA('#list',s,flK);l0();flB('#list',s,flK,m)}}

/* ----- мои вузы: свой порядок перетаскиванием, удаление с возвратом ----- */
const lsOrd=()=>Array.isArray(st.sn.lo)?st.sn.lo:null;
const favO=()=>{const a=st.fav.map(by).sort((x,y)=>endOf(uIso(x))-endOf(uIso(y))),o=lsOrd();if(!o)return a;const i=u=>{const n=o.indexOf(u.id);return n<0?999:n};return a.sort((x,y)=>i(x)-i(y))};
trkH=(t0=>function(){const h=t0(),d=document.createElement('template');d.innerHTML=h;const l=d.content.querySelector('.ls7'),m=new Map([...l.children].map(e=>[flK(e).slice(5),e]));
 for(const u of favO()){const e=m.get(u.id);if(!e)continue;e.dataset.id=u.id;if(st.fav.length>1)$('.mv1',e).insertAdjacentHTML('afterbegin',`<button class="grp" data-raw data-grip="${u.id}" aria-label="${L('Move. Use the arrow keys','Переместить. Работают стрелки','Жылжыту. Бағыт пернелері жұмыс істейді')}">${ic('grip')}</button>`);l.append(e)}
 if(lsOrd()&&st.fav.length>1)l.insertAdjacentHTML('beforebegin',`<button class="tl lso" data-raw data-do="lsdl">${ic('clock')}${L('Sort by deadline','По сроку','Мерзім бойынша')}</button>`);return d.innerHTML})(trkH);
const lsMv=(sel='.ls7')=>flA(sel,'.mv7',flK),lsDone=(m,skip)=>flB('.ls7','.mv7',flK,m,skip);
const lsSet=(ids,skip)=>{const m=lsMv();st.sn.lo=ids;save();const l=$('.ls7'),e=new Map([...l.children].map(x=>[x.dataset.id,x]));ids.forEach(i=>e.get(i)&&l.append(e.get(i)));lsDone(m,skip);if(!$('.lso'))l.insertAdjacentHTML('beforebegin',`<button class="tl lso" data-raw data-do="lsdl">${ic('clock')}${L('Sort by deadline','По сроку','Мерзім бойынша')}</button>`)};
ACT.lsdl=()=>{const m=lsMv();st.sn.lo=null;save();render(1);lsDone(m)};
document.addEventListener('keydown',e=>{const g=e.target.dataset?.grip;if(!g||!/^Arrow(Up|Down)$/.test(e.key))return;e.preventDefault();const a=$$('.ls7>.mv7').map(x=>x.dataset.id),i=a.indexOf(g),j=i+(e.key==='ArrowUp'?-1:1);if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];lsSet(a);$(`[data-grip="${g}"]`).focus()});
document.addEventListener('pointerdown',e=>{const h=e.target.closest?.('[data-grip]');if(!h||e.button)return;e.preventDefault();const it=h.closest('.mv7'),L0=$$('.ls7>.mv7'),H=L0.map(x=>x.getBoundingClientRect()),from=L0.indexOf(it),gap=L0[1]?Math.max(0,(H[1]?.top??0)-(H[0]?.bottom??0)):0,y0=e.clientY,s0=scrollY;let to=from,y=y0,raf=0;
 h.setPointerCapture(e.pointerId);it.classList.add('drg');document.body.classList.add('drgs');
 const tick=()=>{raf=0;const edge=y<90?-9:y>innerHeight-90?9:0;if(edge){scrollBy(0,edge)}const d=y-y0+scrollY-s0;it.style.transform=`translateY(${d}px) scale(1.015)`;const c=H[from].top+H[from].height/2+d;to=H.reduce((n,r,i)=>i===from?n:n+(i<from?(c<r.top+r.height/2?-1:0):(c>r.top+r.height/2?1:0)),from);
  L0.forEach((x,i)=>{if(x===it)return;const s=i>from&&i<=to?-1:i<from&&i>=to?1:0;x.style.transform=s?`translateY(${s*(H[from].height+gap)}px)`:''});if(edge)raf=requestAnimationFrame(tick)};
 const mv=x=>{y=x.clientY;if(!raf)raf=requestAnimationFrame(tick)},up=()=>{cancelAnimationFrame(raf);h.removeEventListener('pointermove',mv);h.removeEventListener('pointerup',up);h.removeEventListener('pointercancel',up);document.body.classList.remove('drgs');it.classList.remove('drg');
  const m=lsMv();L0.forEach(x=>{x.style.transition='none';x.style.transform=''});const a=L0.map(x=>x.dataset.id);a.splice(to,0,a.splice(from,1)[0]);
  const l=$('.ls7');if(to!==from){lsSet(a)}else{lsDone(m)}
  if(to!==from&&!calm){const r=m.get('#vuz-'+a[to]),n=it.getBoundingClientRect();it.getAnimations().forEach(z=>z.cancel());it.animate([{transform:`translateY(${r.top-n.top}px) scale(1.015)`},{transform:'none'}],{duration:260,easing:MZ})}
  requestAnimationFrame(()=>L0.forEach(x=>x.style.transition=''))};
 h.addEventListener('pointermove',mv);h.addEventListener('pointerup',up);h.addEventListener('pointercancel',up)});
/* убрали вуз: карточка уходит, кнопка в сообщении возвращает её на то же место со всеми отметками */
{const f0=ACT.fav;ACT.fav=function(id,b){const off=st.fav.includes(id),sv=off&&base==='saved'&&!dlg.open;if(!sv)return f0(id,b);
 const keep={i:st.fav.indexOf(id),t:st.trk[id],l:st.lst[id],o:lsOrd()?.slice()},m=lsMv(),e=b?.closest?.('.mv7');
 const go=()=>{const t0=toast;let d;toast=(...a)=>d=t0(...a);try{f0(id,b)}finally{toast=t0}lsDone(m);if(!d)return;
  d.classList.add('udo');d.lastChild.textContent=L('Removed from your list','Вуз убран из списка','ЖОО тізімнен алынды');const u=document.createElement('button');u.type='button';u.textContent=L('Undo','Вернуть','Қайтару');d.append(u);
  u.onclick=()=>{d.remove();if(st.fav.includes(id))return;const n=lsMv();st.fav.splice(keep.i,0,id);if(keep.t)st.trk[id]=keep.t;if(keep.l)st.lst[id]=keep.l;if(keep.o)st.sn.lo=keep.o;save();if(base==='saved')render(1);else head();lsDone(n)}};
 if(calm||!e)return go();e.style.pointerEvents='none';e.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateX(28px)'}],{duration:180,easing:'ease-in',fill:'forwards'}).finished.then(go,go)}}

/* ----- шаги вперёд и назад приезжают со своей стороны ----- */
const stepIn=(sel,d)=>{if(!calm)$$(sel).forEach(e=>e.animate([{opacity:0,transform:`translateX(${d*34}px)`},{opacity:1,transform:'none'}],{duration:320,easing:MZ}))};
{const n0=ACT.obn,p0=ACT.obb,w=f=>function(...a){const i=ob.i,r=f(...a);if(base==='start'&&ob.i!==i)stepIn('.o8m>*:not(.o8a)',ob.i>i?1:-1);return r};ACT.obn=w(n0);ACT.obb=w(p0)}
{const n0=ACT.next;ACT.next=function(...a){const i=G?.i,r=n0(...a);if(G&&G.i!==i&&!G.end)stepIn('#over .qz',1);return r}}

/* ----- раскрытие списка документов: растёт из своей строки ----- */
{const f0=ACT.mvo;ACT.mvo=function(id,b){const m=lsMv(),cl=mvO.has(id),e=b?.closest?.('.mv7')?.querySelector('.dl7');const go=()=>{const r=f0(id,b);lsDone(m);const n=$(`.mv7[data-id="${id}"] .dl7`);if(n&&!calm){const h=n.offsetHeight;n.style.overflow='clip';n.animate([{height:0,opacity:0},{height:h+'px',opacity:1}],{duration:300,easing:MZ}).finished.then(()=>n.style.overflow='',()=>{})}return r};
 if(cl&&e&&!calm){e.style.overflow='clip';e.animate([{height:e.offsetHeight+'px',opacity:1},{height:0,opacity:0}],{duration:200,easing:MZ,fill:'forwards'}).finished.then(go,go);return}return go()}}
/* ----- одна иконка превращается в другую ----- */
document.addEventListener('click',e=>{if(calm)return;const b=e.target.closest?.('.ib[data-do],.burger,.sbo'),k=b?.dataset.do,s0=b&&$('svg',b)?.innerHTML;if(!s0)return;setTimeout(()=>{const n=b.isConnected?b:$(`.ib[data-do="${CSS.escape(k)}"]`),s=n&&$('svg',n);if(s&&s.innerHTML!==s0&&!s.getAnimations().length)s.animate([{opacity:0,transform:'rotate(-60deg) scale(.55)'},{opacity:1,transform:'none'}],{duration:300,easing:MZ})},0)});

/* ----- после каждой отрисовки ----- */
for(const [v,s] of [['dash','.kpi b'],['stats','.kpi b'],['profile','.kpi b'],['admin','.kpi b']]){const a0=AFTER[v];AFTER[v]=function(...a){const r=a0?.(...a);numIn($('#main'),s);return r}}
