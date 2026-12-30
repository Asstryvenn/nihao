/* ---------- запуск. Лёгкие страницы открываются сразу, остальные ждут тяжёлые скрипты (lateGo в core.js) ---------- */
{const h=()=>location.hash.slice(1)||(window.pgOn?.()?'page':'home'),go=()=>{head();foot();route();bootOff();window.BOOTED=1;bootR();
 /* на странице фильма сначала видео, потом остальное */
 /^kino-/.test(h())?setTimeout(lateGo,2500):lateGo()},wait=()=>dicL(st.lang).then(()=>h()==='page'||lateOk(h())?go():lateGo().then(()=>st.lang==='kk'?kkAll():0).then(go));
if(window.claude?.hot?.ready)window.claude.hot.ready(d=>{if(d)merge(d);wait()});else wait();
/* главная уже на экране: досчитываем карту, когда приехал её скрипт */
lateP.then(()=>{if(base==='home'&&mapBox?.isConnected)initMap()})}
