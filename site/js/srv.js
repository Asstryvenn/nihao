/* ---------- сервер: код из письма, Telegram, рассылка. Работает, когда в content.js задан SERVER.api ---------- */
const SrvOn=!!SERVER.api;let ME=null,otpA=0,otpT=0,otpE='',otpNext='';
const api=async(m,u,b)=>{let r;try{r=await fetch(SERVER.api+u,{method:m,credentials:'same-origin',headers:{'content-type':'application/json'},body:b?JSON.stringify(b):undefined})}catch(e){return {s:0,error:'Нет связи с сервером'}}return {s:r.status,...(await r.json().catch(()=>({error:'Нет связи с сервером'})))}};

/* что нужно серверу для утренней рассылки */
const srvList=()=>st.fav.map(id=>U.find(u=>u.id===id)).filter(Boolean).map(u=>({id:u.id,name:nm(u),deadline:uIso(u)||null,category:u.csc?'Грант CSC':'',missing:DOCS.filter((d,i)=>!st.docs.includes(i)).slice(0,6)}));
const srvPlan=()=>st.plan?dayTasks(st.plan,day()).map(t=>tname(t).replace(/<[^>]+>/g,'')+(t.t?': '+t.t:'')).join(', ').slice(0,300):'';
let srvW=0,srvS='';
const srvPush=()=>{if(!ME)return;clearTimeout(srvW);srvW=setTimeout(async()=>{let l=[];try{l=srvList()}catch(e){}const k=JSON.stringify(l);api('PATCH','/me',{data:{...st,exam:null,planLine:srvPlan()}});if(k!==srvS&&(await api('PUT','/saved',{list:l})).saved!=null)srvS=k},2500)};
window.onSave=srvPush;
async function srvMe(first){const r=await api('GET','/me');if(r.s!==200){ME=null;return false}ME=r;if(first){const g=st;if(r.data&&Object.keys(r.data).length){st=fresh();merge(r.data);st.fav=[...new Set([...st.fav,...g.fav])];if(!st.plan&&g.plan)st.plan=g.plan}st.user={...(st.user||{}),name:r.name||r.email.split('@')[0],email:r.email};save();head();foot()}return true}
const srvIn=async t=>{await srvMe(true);location.hash='profile';toast(t)};

/* ----- страница кода: шесть полей ----- */
V.kod=()=>auth('Введи код из письма',SrvOn?`<span>Отправили 6 цифр на</span> <b ${RW}>${esc(otpE||'твою почту')}</b>`:'Письма с кодом начнут приходить, когда подключим сервер.',`<form id="kodf" novalidate style="margin-top:22px"><div class="otp" role="group" aria-label="Код из письма">${[0,1,2,3,4,5].map(i=>`<input inputmode="numeric" pattern="[0-9]*" maxlength="6" ${i?'':'autocomplete="one-time-code"'} aria-label="Цифра ${i+1}" data-otp="${i}" ${SrvOn?'':'disabled'}>`).join('')}</div><p class="er" id="kerr" role="alert" style="min-height:22px;margin:10px 0"></p><button class="btn big w" ${SrvOn?'':'disabled'}>Подтвердить</button></form><p class="mute" style="margin-top:16px" id="kres"></p><p style="margin-top:10px"><a href="#login">Другая почта</a></p>`);
const kRes=()=>{const e=$('#kres');if(!e)return clearInterval(otpT);const n=Math.ceil((otpA-Date.now())/1000);if(n>0){e.textContent=T(`Новый код можно запросить через ${n} с`)}else{clearInterval(otpT);e.innerHTML=SrvOn?`<button class="tl" data-do="kagain">${T('Отправить код ещё раз')}</button>`:''}};
AFTER.kod=()=>{clearInterval(otpT);kRes();otpT=setInterval(kRes,500);if(SrvOn)$('[data-otp="0"]')?.focus()};
const kIn=()=>$$('[data-otp]'),kVal=()=>kIn().map(x=>x.value).join('');
document.addEventListener('input',e=>{const i=e.target;if(i.dataset?.otp==null)return;const a=kIn(),d=i.value.replace(/\D/g,''),n=+i.dataset.otp;$('#kerr').textContent='';a.forEach(x=>x.removeAttribute('aria-invalid'));if(d.length>1){const at=d.length===6?0:n;[...d].slice(0,6-at).forEach((c,j)=>a[at+j].value=c);a[Math.min(5,at+d.length)].focus()}else{i.value=d;if(d&&n<5)a[n+1].focus()}if(kVal().length===6)$('#kodf').requestSubmit()});
document.addEventListener('keydown',e=>{const i=e.target;if(i.dataset?.otp==null)return;const a=kIn(),n=+i.dataset.otp;if(e.key==='Backspace'&&!i.value&&n){a[n-1].value='';a[n-1].focus();e.preventDefault()}if(e.key==='ArrowLeft'&&n){a[n-1].focus();e.preventDefault()}if(e.key==='ArrowRight'&&n<5){a[n+1].focus();e.preventDefault()}});
document.addEventListener('focusin',e=>{if(e.target.dataset?.otp!=null)e.target.select()});
const toKod=(e,w=60)=>{otpE=e;otpA=Date.now()+w*1000;location.hash==='#kod'?render(1):location.hash='kod'};
let kBusy=0;
FORM.kodf=async f=>{if(!SrvOn||kBusy)return;const c=kVal();if(c.length<6){$('#kerr').textContent=T('Впиши все 6 цифр');return}kBusy=1;const r=await api('POST','/auth/otp/verify',{code:c});kBusy=0;if(r.next==='done')return srvIn(otpNext==='reg'?'Аккаунт создан':'С возвращением');if(r.next==='password'){otpNext='pass';return location.hash='zabyl'}$('#kerr').textContent=T(r.error);const a=kIn();a.forEach(x=>{x.value='';x.setAttribute('aria-invalid','true')});a[0]?.focus();if(r.state==='expired'||r.state==='locked'){otpA=Math.min(otpA,Date.now()+6e4);kRes()}};
Object.assign(ACT,{async kagain(){const r=await api('POST','/auth/otp/send');otpA=Date.now()+(r.wait||60)*1000;if(r.s===200)toast('Код отправлен');else if(r.s!==429)$('#kerr').textContent=T(r.error);clearInterval(otpT);kRes();otpT=setInterval(kRes,500)}});

/* ----- формы входа через сервер ----- */
if(SrvOn){
 const say=(f,r,k='p')=>err(f,k,T(r.error||'Нет связи с сервером'));
 FORM.regf=f=>{if(!okE(f)||!okP(f))return;return busy(f,async()=>{const e=em(f),n=st.user?.name||nameOf(e),r=await api('POST','/auth/register',{email:e,password:f.elements.p.value,name:n});if(r.next!=='code')return say(f,r,r.s===409?'e':'p');otpNext='reg';toKod(e,r.wait)})};
 FORM.logf=f=>{if(!okE(f)||!err(f,'p',f.elements.p.value?'':'Введи пароль'))return;return busy(f,async()=>{const e=em(f),r=await api('POST','/auth/login',{email:e,password:f.elements.p.value});if(r.next==='done')return srvIn('С возвращением');if(r.next!=='code')return say(f,r);otpNext='log';toKod(e,r.wait)})};
 V.zabyl=()=>otpNext==='pass'?auth('Новый пароль','Код подошёл. Придумай новый пароль.',`<form id="resf" novalidate>${pwF('p','Новый пароль','new-password',meter())}${pwF('p2','Повтори пароль','new-password',again)}<button class="btn big w">Сменить пароль</button></form>`):auth('Новый пароль','Пришлём код на почту.',`<form id="resf" novalidate>${mailF}<button class="btn big w">Получить код</button></form><p style="margin-top:16px"><a href="#login">Вернуться ко входу</a></p>`);
 FORM.resf=f=>{if(otpNext==='pass'){if(!okP(f))return;return busy(f,async()=>{const r=await api('POST','/auth/password',{password:f.elements.p.value});if(r.next!=='done')return say(f,r);otpNext='';srvIn('Пароль изменён')})}if(!okE(f))return;return busy(f,async()=>{const e=em(f),r=await api('POST','/auth/reset',{email:e});if(r.next!=='code')return say(f,r,'e');otpNext='reset';toKod(e,r.wait)})};
 const lo=ACT.logout,wi=ACT.wipe;ACT.logout=async(...a)=>{await api('POST','/auth/logout');ME=null;lo?.(...a)};
 ACT.wipe=async(x,b)=>{if(armed&&ME){const r=await api('DELETE','/me');if(!r.ok)return toast(r.error);ME=null}wi(x,b)};
 const gq=new URLSearchParams(location.search).get('google');if(gq)history.replaceState(null,'',location.pathname+location.hash);
 srvMe(gq==='ok').then(o=>{if(gq==='ok')toast(o?'С возвращением':'Нет связи с сервером');if(o&&base==='profile')render(1)});
 if(gq&&gq!=='ok')toast(gq==='cancel'?'Вход через Google отменён':'Через Google войти не вышло. Попробуй ещё раз');
}

/* ----- уведомления в профиле ----- */
const swR=(k,t,d,on,dis)=>`<label class="row" style="justify-content:space-between;flex-wrap:nowrap;padding:14px 0"><span><b>${t}</b><br><span class="mute sm">${d}</span></span><input class="sw" type="checkbox" data-srv="${k}" ${on?'checked':''} ${dis?'disabled':''}></label>`;
const notH=()=>{const off=!ME,tg=ME?.telegram;return `<section class="sec nts" style="padding-top:60px"><h2 style="font-size:32px">Уведомления</h2>${off?`<p class="mute" style="margin-top:8px">${SrvOn?'Войди в аккаунт, чтобы включить.':'Заработают, когда подключим сервер. Пока сроки можно добавить в календарь телефона.'}</p>`:''}
 <div class="ntg"><div class="card"><div class="hsp"><span class="it" style="--c:#2A9BD8">${ic('send')}</span><div class="sp"><h3>Telegram</h3><p class="mute sm">${tg?.on?`<span>Подключён</span>${tg.username?` <span ${RW}>@${esc(tg.username)}</span>`:''}`:'Не подключён'}</p></div></div><p class="mute" style="margin:14px 0">Каждое утро бот пришлёт сроки твоих вузов и чего не хватает.</p><div class="row">${tg?.on?'<button class="btn s sml" data-do="tgtest">Отправить тестовое сообщение</button><button class="tl" data-do="tgoff">Отключить</button>':`<button class="btn sml" data-do="tgon" ${off?'disabled':''}>Подключить Telegram</button>`}</div></div>
 <div class="card">${swR('notify_email','Дедлайны вузов на почту','Сохранённые вузы, до срока 60 дней и меньше',ME?.notify_email,off)}${swR('notify_telegram','Дедлайны вузов в Telegram','То же самое, но в бот',ME?.notify_telegram&&tg?.on,off||!tg?.on)}${swR('notify_plan','Ежедневный план CSCA и HSK','Добавим к утреннему сообщению',ME?.notify_plan,off)}${swR('two_factor_enabled','Код из письма при входе','Защищает, если пароль узнали',ME?.two_factor_enabled,off)}</div></div></section>`};
const V_prof=V.profile;V.profile=()=>{const h=V_prof(),i=h.lastIndexOf('</div>');return h.slice(0,i)+notH()+h.slice(i)};
document.addEventListener('change',async e=>{const k=e.target.dataset?.srv;if(!k||!ME)return;const v=e.target.checked,r=await api('PATCH','/me',{[k]:v});if(r.ok){ME[k]=v;toast('Сохранено')}else{e.target.checked=!v;toast(r.error)}});
let tgW=0;
Object.assign(ACT,{async tgon(){const w=window.open('','_blank'),r=await api('POST','/telegram/link');if(!r.url){w?.close();return toast(r.error)}if(w)w.location=r.url;else location.href=r.url;clearInterval(tgW);let n=0;tgW=setInterval(async()=>{if(++n>60)return clearInterval(tgW);if(await srvMe(false)&&ME.telegram.on){clearInterval(tgW);toast('Telegram подключён');if(base==='profile')render(1)}},3000)},
 async tgoff(){const r=await api('DELETE','/telegram/link');if(r.ok){ME.telegram={on:false};render(1);toast('Telegram отключён')}else toast(r.error)},
 async tgtest(){const r=await api('POST','/telegram/test');toast(r.ok?'Отправили, проверь Telegram':r.error)}});
