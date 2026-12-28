/* Плавные переходы: карточка становится страницей, «назад» возвращает её на место, меню растёт из своей кнопки.
   Браузер старый или в системе выключена анимация: всё работает так же, просто без движения */
let vtT=null,vtImg=null,vtLast=location.hash,vtFrom='',vtAt=0;const vtY={};
const vtOk=()=>!calm&&!!document.startViewTransition&&!document.hidden;
const vtIn=i=>{if(!i?.isConnected)return false;const r=i.getBoundingClientRect();return r.width>30&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth};
const vtPic=a=>$('img',a)||$('img',a.closest('article,li')||a);
const vtCard=h=>$$(`#main a[href="${h}"]`).map(vtPic).find(vtIn);
/* большое фото открытой страницы: у вуза то, которое сейчас в галерее */
const vtHero=()=>{if(dlg.open){const g=$('.gal',dlg);return g&&$$('img',g)[Math.round(g.scrollLeft/(g.clientWidth||1))]}return $('#main .hero-i')};
function vtGo(a,run,to){
 let b;a.style.viewTransitionName='vt-ph';HTML.classList.add('vt');
 const t=document.startViewTransition(async()=>{a.style.viewTransitionName='';const o=dlg.open;if(!o)dlg.dataset.vt='1';run();if(!o&&!dlg.open)delete dlg.dataset.vt;b=to();if(!b)return;
  await Promise.race([b.decode?b.decode().catch(()=>{}):0,new Promise(r=>setTimeout(r,160))]);if(vtIn(b))b.style.viewTransitionName='vt-ph'});
 vtT=t;t.ready.catch(()=>{});
 t.finished.catch(()=>{}).then(()=>{for(const x of [a,b])if(x)x.style.viewTransitionName='';if(vtT===t){vtT=null;HTML.classList.remove('vt')}})}
dlg.addEventListener('close',()=>delete dlg.dataset.vt);
/* закрыть окно вуза так, чтобы фото вернулось в свою карточку */
function closeU(){const h=location.hash,a=dlg.open&&h.startsWith('#vuz-')&&vtOk()?vtHero():null,c=a&&vtIn(a)&&vtCard(h);if(c)vtGo(a,closeD,()=>c);else closeD()}
function routeT(){
 const h=location.hash||'#home',was=vtLast||'#home',pg=/^#(vuz|gayd)-/,cl=Date.now()-vtAt<1500;vtLast=h;
 if(quiet)return route();
 /* кнопка браузера «назад» из окна вуза: список под ним остаётся на месте */
 if(dlg.open&&was.startsWith('#vuz-')&&h===vtFrom){const a=vtOk()&&vtHero(),c=a&&vtIn(a)&&vtCard(was);return c?vtGo(a,()=>dlg.close(),()=>c):dlg.close()}
 const back=pg.test(was)&&h===vtFrom||!cl;
 const go=()=>{route();if(back&&vtY[h]!=null&&!pg.test(h))scrollTo(0,vtY[h])};
 if(pg.test(h)&&!was.startsWith('#vuz-'))vtFrom=was;
 if(!vtOk())return go();
 if(pg.test(h)){const s=cl&&vtImg?.h===h&&vtIn(vtImg.i)?vtImg.i:null;return s?vtGo(s,go,vtHero):go()}
 if(was.startsWith('#gayd-')&&back){const a=vtHero();if(vtIn(a))return vtGo(a,go,()=>vtCard(was))}
 go()}
document.addEventListener('click',e=>{const a=e.target.closest?.('a[href^="#"]');if(!a)return;vtAt=Date.now();if(!dlg.open)vtY[location.hash||'#home']=scrollY;vtImg={h:a.getAttribute('href'),i:vtPic(a)}},true);

/* меню: точка роста там, где кнопка. Закрыть можно в любой момент, движение просто разворачивается */
function mnGrow(m,b,l){if(!m)return;const p=b?.getBoundingClientRect?.(),r=m.classList.contains('mnu')?{left:0,top:0}:{left:m.offsetLeft,top:m.offsetTop};
 if(p?.width){m.style.setProperty('--ox',p.left+p.width/2-r.left+'px');m.style.setProperty('--oy',p.top+p.height/2-r.top+'px')}
 l.forEach((x,i)=>x.style.setProperty('--i',Math.min(i,9)))}
function mnOut(m){if(!m)return;if(calm)return m.remove();m.id='';m.classList.add('out');m.inert=true;setTimeout(()=>m.remove(),190)}
