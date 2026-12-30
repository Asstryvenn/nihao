/* ---------- оценка сайта: одно маленькое окно после первого задания или фильма ----------
   rtQ ставит rtGo() в core.js, когда человек что-то решил или досмотрел. Спрашиваем один раз */
let oc8=null;/* {s: звёзды, sent} пока окно открыто */
const ocBusy=()=>document.hidden||$('#over').innerHTML||document.querySelector('dialog[open]')||(st.exam&&!st.exam.done&&base==='test')||['login','register','start','zabyl','kod'].includes(base)||(base==='proba'&&pbS().i<PBN)||($('#knv')&&!$('#knv').paused)||document.activeElement?.matches('input,textarea,[contenteditable=true]');
const ocT=()=>L('How do you like Feiluna?','Как тебе Feiluna?','Feiluna ұнай ма?');
const ocStar=()=>`<div class="ocst" role="group" aria-label="${L('Rating','Оценка','Баға')}">${[1,2,3,4,5].map(i=>`<button data-do="ocs:${i}" aria-pressed="${oc8.s===i}" class="${i<=oc8.s?'on':''}" aria-label="${L(`${i} out of 5`,`${i} из 5`,`5-тен ${i}`)}">${ic('star')}</button>`).join('')}</div>`;
const ocAskT=()=>oc8.s>3?L('What did you like?','Что понравилось?','Не ұнады?'):L('What should we fix?','Что исправить?','Нені түзету керек?');
const ocH=()=>`<button class="ib ocx1" data-do="ocx" aria-label="${L('Close','Закрыть','Жабу')}">${ic('x')}</button><h2>${ocT()}</h2>${ocStar()}<form id="ocf" ${oc8.s?'':'hidden'}><label for="ocm">${ocAskT()}</label><textarea class="in" id="ocm" rows="2" maxlength="1000" placeholder="${L('Optional','По желанию','Қаласаң жаз')}"></textarea><button class="btn">${L('Send','Отправить','Жіберу')}</button></form>`;
const ocOpen=()=>{if($('#oc8'))return;oc8={s:0,sent:0};const d=document.createElement('section');d.id='oc8';d.className='oc8';d.dataset.raw='';d.setAttribute('aria-label',ocT());d.innerHTML=ocH();document.body.append(d);document.body.classList.add('ocon')};
const ocHide=()=>{$('#oc8')?.remove();document.body.classList.remove('ocon');oc8=null};
const ocBody=()=>({kind:'rate',stars:oc8.s,text:($('#ocm')?.value||'').trim(),info:rInf()});
/* отправка одна на человека: нажал «Отправить», закрыл окно или ушёл со страницы, звёзды не пропадут */
const ocSave=()=>{st.sn.rev={d:day(),s:oc8?.s||0};save()};
const ocOut=async()=>{if(!oc8?.s||oc8.sent)return true;oc8.sent=1;const o=ocBody();if(!SrvOn)return true;const r=await api('POST','/feedback',o);if(!r.ok&&r.s!==400){st.sn.fb=[...(Array.isArray(st.sn.fb)?st.sn.fb:[]),{...o,at:new Date().toISOString()}].slice(-6);save()}return true};
Object.assign(ACT,{ocs(i){if(!oc8)return;const f=!oc8.s;oc8.s=+i;ocSave();$('#oc8 .ocst').outerHTML=ocStar();$('#ocf').hidden=false;$('#ocf label').textContent=ocAskT();$(`#oc8 .ocst button:nth-child(${i})`)?.focus({preventScroll:true})},
 ocx(){ocSave();ocOut();ocHide()}});
document.addEventListener('submit',async e=>{if(e.target.id!=='ocf')return;e.preventDefault();if(!oc8)return;ocOut();const d=$('#oc8');d.innerHTML=`<div class="ocok" role="status">${ball('joy',56)}<b>${L('Thank you!','Спасибо!','Рақмет!')}</b></div>`;setTimeout(()=>{if(d.isConnected)ocHide()},2200)});
addEventListener('pagehide',()=>{if(oc8?.s&&!oc8.sent&&SrvOn){oc8.sent=1;navigator.sendBeacon?.(SERVER.api+'/feedback',new Blob([JSON.stringify(ocBody())],{type:'application/json'}))}});
{const o=window.onLang;window.onLang=()=>{o?.();if($('#oc8')&&oc8&&!oc8.sent){const v=$('#ocm')?.value||'';$('#oc8').innerHTML=ocH();if($('#ocm'))$('#ocm').value=v}}}
if(!st.sn.rev&&!IN){const t=setInterval(()=>{if(st.sn.rev)return clearInterval(t);if(rtQ&&Date.now()-rtQ>3000&&!ocBusy()){clearInterval(t);ocOpen()}},800)}
