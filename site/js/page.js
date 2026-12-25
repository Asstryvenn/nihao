/* Страницы для поиска (/ru/from-kazakhstan и другие): тот же сайт, у каждой свой адрес и готовый текст.
   Их собирает server/scripts/seo.mjs. На обычном адресе здесь ничего не включается */
let PG=null;
if(HTML.dataset.pg!=null){
 const seen=new Map(),read=d=>{const [l,...s]=d.documentElement.dataset.pg.split('/');return{l,s:s.join('/'),h:$('#main',d).firstElementChild.innerHTML,t:d.title}};
 const pathOf=(l,s)=>(l==='en'?'':'/'+l)+(s?'/'+s:'')||'/',off=()=>location.pathname==='/';
 PG=read(document);seen.set(location.pathname,PG);
 window.pgOn=()=>!off()&&!!PG.s;
 V.page=()=>{if(st.lang!==PG.l)st.lang=PG.l;return `<div data-raw>${PG.h.replace('<!--orb-->',ball('hi',170)).replace('<!--fin-->',fin8H())}</div>`};
 AFTER.page=()=>{document.title=PG.t;rvO();requestAnimationFrame(()=>{const c=$('#bh8');if(c)BH.start(c);scr8()})};
 const leave=()=>{if(off())return;PG.y=vtY['#home']=scrollY;document.title='Feiluna'};
 /* раздел сайта открывается на главном адресе: /ru/csca -> /#bank */
 addEventListener('hashchange',()=>{if(!off()&&location.hash){document.title='Feiluna';history.replaceState(null,'','/'+location.hash)}},true);
 const open=async p=>{let g=seen.get(p);if(!g)try{const r=await fetch(p);if(!r.ok)throw 0;g=read(new DOMParser().parseFromString(await r.text(),'text/html'));seen.set(p,g)}catch(e){return location.assign(p)}
  leave();history.pushState(null,'',p);PG=g;st.lang=g.l;save();route()};
 addEventListener('click',e=>{const a=e.target.closest?.('a[href]');if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target)return;const h=a.getAttribute('href');
  if(/^\/?#/.test(h)){if(off()&&h[0]==='#')return;e.preventDefault();leave();history.pushState(null,'',h[0]==='#'?'/'+h:h);dispatchEvent(new HashChangeEvent('hashchange'))}
  else if(h==='/'){e.preventDefault();leave();history.pushState(null,'','/');route()}
  else if(/^\/(?!\/|privacy|terms|api\/)[\w\/-]*$/.test(h)){e.preventDefault();open(h)}});
 addEventListener('popstate',()=>{if(location.hash)return;const g=seen.get(location.pathname);if(g){PG=g;vtY['#home']=g.y||0}route();scrollTo(0,g?.y||0)});
 const lang=ACT.lang;ACT.lang=l=>{if(off())return lang(l);if(l===PG.l)return menuX();if(PG.s){menuX();return open(pathOf(l,PG.s))}history.replaceState(null,'',pathOf(l,''));lang(l)}
}
