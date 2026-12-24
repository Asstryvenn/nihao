/* ---------- сервер: код из письма, Telegram, рассылка. Работает, когда в content.js задан SERVER.api ---------- */
const SrvOn=!!SERVER.api;let ME=null,meOk=false,meOff=false,otpA=0,otpT=0,otpE='',otpNext='';
const api=async(m,u,b)=>{let r;try{r=await fetch(SERVER.api+u,{method:m,credentials:'same-origin',headers:{'content-type':'application/json'},body:b?JSON.stringify(b):undefined})}catch(e){return {s:0,error:'Нет связи с сервером'}}return {s:r.status,...(await r.json().catch(()=>({error:'Нет связи с сервером'})))}};

/* что нужно серверу для утренней рассылки */
const srvList=()=>st.fav.map(id=>U.find(u=>u.id===id)).filter(Boolean).map(u=>({id:u.id,name:nm(u),deadline:uIso(u)||null,category:u.csc?'Грант CSC':'',missing:DOCS.filter((d,i)=>!st.docs.includes(i)).slice(0,6)}));
const srvPlan=()=>st.plan?dayTasks(st.plan,day()).map(t=>tname(t).replace(/<[^>]+>/g,'')+(t.t?': '+t.t:'')).join(', ').slice(0,300):'';
let srvW=0,srvS='';
const srvPush=()=>{if(!ME)return;clearTimeout(srvW);srvW=setTimeout(async()=>{let l=[];try{l=srvList()}catch(e){}const k=JSON.stringify(l);api('PATCH','/me',{data:{...st,exam:null,planLine:srvPlan()}});if(k!==srvS&&(await api('PUT','/saved',{list:l})).saved!=null)srvS=k},2500)};
window.onSave=srvPush;
async function srvMe(first){const was=meOk,r=await api('GET','/me');meOk=true;meOff=!r.s||r.s>=500;if(r.s!==200){ME=null;if(!was&&['pricing','admin','bank','profs'].includes(base)&&!G)render(1);return false}ME=r;st.sn.pl=r.plan?.pro?Date.parse(r.plan.until)||Date.now()+864e5*3:0;if(r.use){const u=useO();for(const k in r.use)u[k]=Math.max(u[k]||0,r.use[k])}if(!was&&['pricing','admin','bank','profs'].includes(base)&&!G)setTimeout(()=>render(1));if(first){const g=st;if(r.data&&Object.keys(r.data).length){st=fresh();merge(r.data);st.fav=[...new Set([...st.fav,...g.fav])];if(!st.plan&&g.plan)st.plan=g.plan}st.user={...(st.user||{}),name:r.name||r.email.split('@')[0],email:r.email};save();head();foot()}return true}
const srvIn=async t=>{await srvMe(true);location.hash='profile';toast(t)};

/* ----- страница кода: шесть полей ----- */
const kTo=()=>{if(otpE){const e=`<b>${esc(otpE)}</b>`;return L(`We sent 6 digits to ${e}`,`Отправили 6 цифр на ${e}`,`${e} поштасына 6 сан жібердік`)}return L('We sent 6 digits to your email','Отправили 6 цифр тебе на почту','Поштаңа 6 сан жібердік')};
V.kod=()=>auth('Введи код из письма',SrvOn?`<span id="kto" data-raw>${kTo()}</span>`:'Письма с кодом начнут приходить, когда подключим сервер.',`<form id="kodf" novalidate style="margin-top:22px"><div class="otp" role="group" aria-label="Код из письма">${[0,1,2,3,4,5].map(i=>`<input inputmode="numeric" pattern="[0-9]*" maxlength="6" ${i?'':'autocomplete="one-time-code"'} aria-label="Цифра ${i+1}" data-otp="${i}" ${SrvOn?'':'disabled'}>`).join('')}</div><p class="er" id="kerr" role="alert" style="min-height:22px;margin:10px 0"></p><button class="btn big w" ${SrvOn?'':'disabled'}>Подтвердить</button></form><p class="mute" style="margin-top:16px" id="kres"></p><p style="margin-top:10px"><a href="#login">Другая почта</a></p>`);
const kRes=()=>{const e=$('#kres');if(!e)return clearInterval(otpT);const n=Math.ceil((otpA-Date.now())/1000);if(n>0){e.textContent=T(`Новый код можно запросить через ${n} с`)}else{clearInterval(otpT);e.innerHTML=SrvOn?`<button class="tl" data-do="kagain">${T('Отправить код ещё раз')}</button>`:''}};
/* после входа через Google или обновления страницы почту и время помнит только сервер */
const kWho=async()=>{const r=await api('GET','/auth/otp');if(base!=='kod')return;if(r.s===401){location.hash=ME?'profile':'login';return}if(r.s!==200)return;otpE=r.email||'';if(r.purpose==='signup')otpNext='reg';otpA=Date.now()+(r.wait||0)*1000;$('#kto').innerHTML=kTo();clearInterval(otpT);kRes();otpT=setInterval(kRes,500)};
AFTER.kod=()=>{clearInterval(otpT);kRes();otpT=setInterval(kRes,500);if(!SrvOn)return;$('[data-otp="0"]')?.focus({preventScroll:true});if(!otpE)kWho()};
document.addEventListener('paste',e=>{if(e.target.dataset?.otp==null)return;const d=(e.clipboardData?.getData('text')||'').replace(/\D/g,'').slice(0,6);if(!d)return;e.preventDefault();const a=kIn(),at=d.length===6?0:+e.target.dataset.otp;[...d].slice(0,6-at).forEach((c,j)=>a[at+j].value=c);a[Math.min(5,at+d.length)].focus();if(kVal().length===6)$('#kodf').requestSubmit()});
const kIn=()=>$$('[data-otp]'),kVal=()=>kIn().map(x=>x.value).join('');
document.addEventListener('input',e=>{const i=e.target;if(i.dataset?.otp==null)return;const a=kIn(),d=i.value.replace(/\D/g,''),n=+i.dataset.otp;$('#kerr').textContent='';a.forEach(x=>x.removeAttribute('aria-invalid'));if(d.length>1){const at=d.length===6?0:n;[...d].slice(0,6-at).forEach((c,j)=>a[at+j].value=c);a[Math.min(5,at+d.length)].focus()}else{i.value=d;if(d&&n<5)a[n+1].focus()}if(kVal().length===6)$('#kodf').requestSubmit()});
document.addEventListener('keydown',e=>{const i=e.target;if(i.dataset?.otp==null)return;const a=kIn(),n=+i.dataset.otp;if(e.key==='Backspace'&&!i.value&&n){a[n-1].value='';a[n-1].focus();e.preventDefault()}if(e.key==='ArrowLeft'&&n){a[n-1].focus();e.preventDefault()}if(e.key==='ArrowRight'&&n<5){a[n+1].focus();e.preventDefault()}});
document.addEventListener('focusin',e=>{if(e.target.dataset?.otp!=null)e.target.select()});
const toKod=(e,w=60)=>{otpE=e;otpA=Date.now()+w*1000;location.hash==='#kod'?render(1):location.hash='kod'};
let kBusy=0;
FORM.kodf=async f=>{if(!SrvOn||kBusy)return;const c=kVal();if(c.length<6){$('#kerr').textContent=L('Enter all 6 digits','Впиши все 6 цифр','6 санды толық енгіз');return}kBusy=1;const r=await api('POST','/auth/otp/verify',{code:c});kBusy=0;if(r.next==='done')return srvIn(otpNext==='reg'?'Аккаунт создан':'С возвращением');if(r.next==='password'){otpNext='pass';return location.hash='zabyl'}$('#kerr').textContent=T(r.error);const a=kIn();a.forEach(x=>{x.value='';x.setAttribute('aria-invalid','true')});a[0]?.focus();if(r.state==='expired'||r.state==='locked'){otpA=Math.min(otpA,Date.now()+6e4);kRes()}};
Object.assign(ACT,{async kagain(){const r=await api('POST','/auth/otp/send');otpA=Date.now()+(r.wait||60)*1000;if(r.s===200)toast('Код отправлен');else if(r.s!==429)$('#kerr').textContent=T(r.error);clearInterval(otpT);kRes();otpT=setInterval(kRes,500)}});

/* ----- формы входа через сервер ----- */
if(SrvOn){
 const say=(f,r,k='p')=>err(f,k,T(r.error||'Нет связи с сервером'));
 FORM.regf=f=>{if(!okE(f)||!okP(f))return;return busy(f,async()=>{const e=em(f),n=st.user?.name||nameOf(e),r=await api('POST','/auth/register',{email:e,password:f.elements.p.value,name:n,agree:true});if(r.next!=='code')return say(f,r,r.s===409?'e':'p');otpNext='reg';toKod(e,r.wait)})};
 FORM.logf=f=>{if(!okE(f)||!err(f,'p',f.elements.p.value?'':'Введи пароль'))return;return busy(f,async()=>{const e=em(f),r=await api('POST','/auth/login',{email:e,password:f.elements.p.value});if(r.next==='done')return srvIn('С возвращением');if(r.next!=='code')return say(f,r);otpNext='log';toKod(e,r.wait)})};
 V.zabyl=()=>otpNext==='pass'?auth('Новый пароль','Код подошёл. Придумай новый пароль.',`<form id="resf" novalidate>${pwF('p','Новый пароль','new-password',meter())}${pwF('p2','Повтори пароль','new-password',again)}<button class="btn big w">Сменить пароль</button></form>`):auth('Новый пароль','Пришлём код на почту.',`<form id="resf" novalidate>${mailF}<button class="btn big w">Получить код</button></form><p style="margin-top:16px"><a href="#login">Вернуться ко входу</a></p>`);
 FORM.resf=f=>{if(otpNext==='pass'){if(!okP(f))return;return busy(f,async()=>{const r=await api('POST','/auth/password',{password:f.elements.p.value});if(r.next!=='done')return say(f,r);otpNext='';srvIn('Пароль изменён')})}if(!okE(f))return;return busy(f,async()=>{const e=em(f),r=await api('POST','/auth/reset',{email:e});if(r.next!=='code')return say(f,r,'e');otpNext='reset';toKod(e,r.wait)})};
 const lo=ACT.logout;ACT.logout=async(...a)=>{await api('POST','/auth/logout');ME=null;lo?.(...a)};
 const gp=new URLSearchParams(location.search),gq=gp.get('google');if(gq==='code'){otpNext='log';otpA=Date.now()+Math.min(3600,+gp.get('w')||60)*1000}if(gq)history.replaceState(null,'',location.pathname+location.hash);
 srvMe(gq==='ok').then(o=>{if(gq==='ok')toast(o?'С возвращением':'Нет связи с сервером');if(o&&['profile','settings'].includes(base))render(1)});
 if(gq&&!['ok','code'].includes(gq))toast(gq==='mail'?L('The email with the code was not sent. Try again later','Письмо с кодом не отправилось. Попробуй позже','Код жазылған хат жіберілмеді. Кейінірек қайталап көр'):gq==='blocked'?L('This account is blocked. Write to support','Аккаунт заблокирован. Напиши в поддержку','Аккаунт бұғатталған. Қолдауға жаз'):gq==='cancel'?'Вход через Google отменён':'Через Google войти не вышло. Попробуй ещё раз');
}

/* ----- уведомления: переключатели лежат в настройках (sys.js) ----- */
document.addEventListener('change',async e=>{const k=e.target.dataset?.srv;if(!k||!ME)return;const v=e.target.checked,r=await api('PATCH','/me',{[k]:v});if(r.ok){ME[k]=v;toast('Сохранено')}else{e.target.checked=!v;toast(r.error)}});
let tgW=0;
Object.assign(ACT,{async tgon(){const w=window.open('','_blank'),r=await api('POST','/telegram/link');if(!r.url){w?.close();return toast(r.error)}if(w)w.location=r.url;else location.href=r.url;clearInterval(tgW);let n=0;tgW=setInterval(async()=>{if(++n>60)return clearInterval(tgW);if(await srvMe(false)&&ME.telegram.on){clearInterval(tgW);toast('Telegram подключён');if(['profile','settings'].includes(base))render(1)}},3000)},
 async tgoff(){const r=await api('DELETE','/telegram/link');if(r.ok){ME.telegram={on:false};render(1);toast('Telegram отключён')}else toast(r.error)},
 async tgtest(){const r=await api('POST','/telegram/test');toast(r.ok?'Отправили, проверь Telegram':r.error)}});
