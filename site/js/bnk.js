/* ---------- готовые задачи: data/bank_math|physics|chem.json ----------
 Собраны из открытых наборов NuminaMath-1.5 (Apache 2.0) и MMLU (MIT), условие на английском, как на экзамене.
 Задачи с пометкой c:'o' написаны и посчитаны нами, на трёх языках. Числа BNKN и BNKT считает tools/build_bank.py.
 Новые задачи дописывать только в конец темы: номер задачи хранится в прогрессе. */
const BNK={},bnkP={},BKS=['math','physics','chem'];
const bnkLoad=s=>BKS.includes(s)?bnkP[s]||(bnkP[s]=dj('bank_'+s).then(d=>{BNK[s]=d}).catch(e=>{delete bnkP[s];throw e})):Promise.resolve();
/* f сработает сразу, если файлы уже есть; без сети сайт живёт на обычных задачах */
const bnkNeed=(ss,f)=>{const a=[...new Set(ss)].filter(s=>BKS.includes(s)&&!BNK[s]);if(!a.length)return f();Promise.all(a.map(bnkLoad)).catch(()=>{}).then(f)};
const LI=()=>{const l=qlang();return l==='ru'?1:l==='kk'?2:0};
const bnQ=(s,k,i)=>{const x=BNK[s]?.[k]?.[i];if(!x)return null;const own=Array.isArray(x.q),p=shuf([0,1,2,3]);
 return {sub:s,k,bid:`${s}|${k}|b${i}`,bn:own?2:1,lv:x.l,t:own?x.q[1]:x.q,q3:own?x.q:null,o:p.map(j=>own?x.o[j][1]:x.o[j]),o3:own?p.map(j=>x.o[j]):null,a:p.indexOf(0),w:own?x.w.map(y=>y[1]):x.w,w3:own?x.w:null}};
/* задачи, у которых есть только английское условие: BNKE. На русском и казахском сайте их видно, только если человек сам выбрал английские условия */
const bnEn=(s,k,i)=>BNKE[s+':'+k]?.[i]==='1',bnOk=(s,k,i)=>qlang()==='en'||!bnEn(s,k,i);
/* случайная задача темы: lv уровень, web можно ли английские тем, кто читает на другом языке */
const bnPick=(s,k,lv,web=qlang()==='en')=>{const a=BNK[s]?.[k];if(!a)return null;const c=[];a.forEach((x,i)=>{if((lv==null||x.l===lv)&&(web||x.c==='o'))c.push(i)});return c.length?bnQ(s,k,P1(c)):null};
/* решение и условие на языке человека */
const qW=q=>q.w3?q.w3.map(x=>x[LI()]):q.bn?q.w:isE()&&q.we||q.w.map(tX);
const qTx=q=>{const l=qlang();return q.q3?q.q3[LI()]:q.bn?q.t:l==='ru'?q.t:l!=='kk'&&q.e?enQ(q.e):trE(q.t)};
/* формулы $...$: пока KaTeX едет, стоит исходный текст, потом он заменяется */
const lxU=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&amp;/g,'&');
const lxH=s=>s.replace(/\$([^$]+)\$/g,(_,x)=>window.katex&&LTE?`<span class="lx">${chTex(lxU(x))}</span>`:(lxGo(),`<span class="lx" data-x="${x.replace(/"/g,'&quot;')}">${x}</span>`));
let lxT=0;const lxGo=()=>{chKatex();if(lxT)return;lxT=setInterval(()=>{if(!window.katex||!LTE)return;clearInterval(lxT);lxT=0;$$('.lx[data-x]').forEach(e=>{e.innerHTML=chTex(e.dataset.x);e.removeAttribute('data-x')})},80)};
