/* ---------- картинка с результатом для сторис: 1080 x 1920, рисуем в браузере, на сервер ничего не уходит ---------- */
const SRP={w:1080,h:1920,x:90},srImg=u=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u});
const SRF='Geist,Onest,"Noto Sans SC","PingFang SC",system-ui,sans-serif';
let srO=null;/* {o: что рисуем, u: готовая картинка, f: файл} */
/* подгоняет размер, чтобы строка влезла в ширину */
const srFit=(c,t,s,w,m=28,b=500)=>{for(;s>m;s-=2){c.font=`${b} ${s}px ${SRF}`;if(c.measureText(t).width<=w)break}return s};
const srWrap=(c,t,w)=>{const o=[];let l='';for(const x of t.split(' ')){const n=l?l+' '+x:x;if(c.measureText(n).width>w&&l){o.push(l);l=x}else l=n}if(l)o.push(l);return o};
const srBg=c=>{const {w,h}=SRP;c.fillStyle='#05070E';c.fillRect(0,0,w,h);
 /* край планеты, как на первом экране сайта */
 const g=c.createRadialGradient(w/2,h+520,760,w/2,h+520,1220);g.addColorStop(0,'#0B1540');g.addColorStop(.5,'#16338F');g.addColorStop(.62,'#2A4DB8');g.addColorStop(.7,'rgba(22,51,143,.55)');g.addColorStop(1,'rgba(5,7,14,0)');c.fillStyle=g;c.fillRect(0,0,w,h)};
async function srDraw(o){const {w,h,x}=SRP,W=w-x*2,v=document.createElement('canvas');v.width=w;v.height=h;const c=v.getContext('2d');
 const all=[o.t,o.s,o.a,...(o.w||[]).flat(),o.n,o.q].filter(Boolean).join('');
 /* китайский шрифт приходит кусками, просим именно эти знаки. Долго не ждём: дальше рисует шрифт телефона */
 await Promise.race([Promise.all(['500 60px Geist','500 60px Onest','500 60px "Noto Sans SC"'].map(f=>document.fonts.load(f,all).catch(()=>0))),new Promise(r=>setTimeout(r,2500))]);
 const [im,lg]=await Promise.all([o.img?srImg(o.img):null,srImg('img/icon.svg'+(window.VER||''))]);
 srBg(c);c.textBaseline='alphabetic';let y=250;
 if(im){const H=Math.round(W*9/16);c.save();c.beginPath();c.roundRect(x,y,W,H,44);c.clip();const k=Math.max(W/im.width,H/im.height);c.drawImage(im,x+(W-im.width*k)/2,y+(H-im.height*k)/2,im.width*k,im.height*k);c.restore();if(o.a){c.fillStyle='rgba(255,255,255,.5)';c.letterSpacing='0px';srFit(c,o.a,26,W,18,400);c.fillText(o.a,x,y+H+42)}y+=H+150}
 else if(lg){c.drawImage(lg,w/2-210,y+10,420,420);y+=580}
 if(o.n){c.textAlign='center';c.fillStyle='#fff';c.letterSpacing='-14px';const s=srFit(c,o.n,300,W,120,450);y+=s*.62;c.fillText(o.n,w/2,y);c.letterSpacing='-1px';if(o.q){c.fillStyle='#B9C8FF';c.font=`500 44px ${SRF}`;y+=100;c.fillText(o.q,w/2,y)}y+=130}
 const al=o.w?'left':'center',X=o.w?x:w/2;c.textAlign=al;c.letterSpacing='-3px';c.fillStyle='#fff';srFit(c,o.t,80,W,62);for(const l of srWrap(c,o.t,W).slice(0,2)){c.fillText(l,X,y);y+=88}
 if(o.s){c.letterSpacing='-1px';c.fillStyle='#B9C8FF';srFit(c,o.s,48,W,30);c.fillText(o.s,X,y-14);y+=50}
 if(o.w){y+=44;for(const [z,p,m] of o.w){c.letterSpacing='0px';c.fillStyle='#fff';c.font=`500 64px ${SRF}`;c.fillText(z,x,y);const zw=Math.max(250,c.measureText(z).width+40);c.fillStyle='#8FA8FF';c.letterSpacing='-1px';const ps=srFit(c,p,38,230,24);c.font=`400 ${ps}px ${SRF}`;c.fillText(p,x+zw,y-4);c.fillStyle='#fff';const mx=x+zw+250;srFit(c,m,42,w-x-mx,24,400);c.fillText(m,mx,y-4);y+=104}}
 /* низ: знак и адрес, выше полосы ответов в сторис */
 c.letterSpacing='-2px';c.font=`500 56px ${SRF}`;const t='feiluna.com',tw=c.measureText(t).width,lw=lg&&(im||o.w)?92:0,lx=(w-tw-lw)/2;if(lw)c.drawImage(lg,lx,1588,72,72);c.textAlign='left';c.fillStyle='#fff';c.fillText(t,lx+lw,1643);
 return v}
const srErr=()=>toast(L('Could not make the picture','Картинка не получилась','Сурет шықпады'));
/* встроенный браузер Инстаграма не умеет сохранять файл кнопкой: там картинку сохраняют долгим нажатием */
const srCan=f=>{try{return !!navigator.canShare?.({files:[f]})}catch(e){return false}};
async function srOpen(o){show(`<div class="srp" data-raw><h3>${L('Picture for Stories','Картинка для сторис','Сториске сурет')}</h3><div class="srv"><p class="mute">${L('Drawing','Рисую','Салып жатырмын')}</p></div></div>`,'srd');
 try{const v=await srDraw(o),b=await new Promise(r=>v.toBlob(r,'image/jpeg',.92));if(!b)throw 0;const f=new File([b],'feiluna.jpg',{type:'image/jpeg'}),u=v.toDataURL('image/jpeg',.92);srO={f,u};const e=$('.srp');if(!e)return;const can=srCan(f);
  $('.srv',e).innerHTML=`<img src="${u}" width="1080" height="1920" alt="${esc([o.n,o.t,o.s].filter(Boolean).join('. '))}">`;
  e.insertAdjacentHTML('beforeend',`<div class="srb">${can?`<button class="btn" data-do="srsh">${ic('shr')}${L('Share','Поделиться','Бөлісу')}</button>`:''}${window.IGB?'':`<button class="btn ${can?'s':''}" data-do="srdl">${L('Save the picture','Сохранить картинку','Суретті сақтау')}</button>`}</div>${window.IGB?`<p class="mute sm">${L('Press and hold the picture to save it','Подержи палец на картинке, чтобы сохранить','Сақтау үшін суретті басып тұр')}</p>`:''}`)}catch(e){ACT.close?.();if(dlg.open)dlg.close();srErr()}}
const srBtn=k=>`<button class="btn s" data-raw data-do="sr:${k}">${ic('img')}${L('Picture for Stories','Картинка для сторис','Сториске сурет')}</button>`;
const SRK={
 kino(){const F=KN.f[kn.k.split('-')[0]];return {img:`img/kino/${kn.k.split('-')[0]}.jpg`,t:L('5 words from the film','5 слов из фильма','Фильмнен 5 сөз'),s:knT(F.t),a:`${F.a}, ${F.l}`,w:kn.f5.map(w=>[w[0],w[1],knW(w[0],w[1]).split(/[,;]/)[0].trim()])}},
 test(){const r=st.exam;return {n:String(r.p),q:L('points out of 100','баллов из 100','100-ден ұпай'),t:L('CSCA mock test','Пробный CSCA','CSCA сынағы'),s:`${r.s==='hsk'?'HSK 3.0':T(PREP[r.s].name)}, ${r.ok} / ${r.qs.length}`,...(r.s==='hsk'?{t:L('HSK mock test','Пробный HSK','HSK сынағы')}:{})}},
 urok(){const r=kqR;return {n:srA+'%',q:L('correct answers','верных ответов','дұрыс жауап'),t:L('Chinese lesson done','Урок китайского пройден','Қытай тілі сабағы өтілді'),s:r.n.t||''}},
 proba(){return {n:`${pbS().ok} / ${PBN}`,q:L('correct answers','верных ответов','дұрыс жауап'),t:L('I tried CSCA tasks','Проба задач CSCA','CSCA есептерін байқап көрдім'),s:L('The exam for universities in China','Экзамен для вузов Китая','Қытай университеттеріне емтихан')}}};
let srA=100;
Object.assign(ACT,{sr(k){try{srOpen(SRK[k]())}catch(e){console.error(e);srErr()}},
 async srsh(){try{await navigator.share({files:[srO.f]})}catch(e){if(e.name!=='AbortError')ACT.srdl()}},
 srdl(){const a=document.createElement('a');a.href=URL.createObjectURL(srO.f);a.download='feiluna.jpg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}});
