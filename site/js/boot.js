/* ---------- запуск ---------- */
head();foot();
if(window.claude?.hot?.ready)window.claude.hot.ready(d=>{if(d){merge(d);head();foot()}route();bootOff();window.BOOTED=1});else{const go=()=>{route();bootOff();window.BOOTED=1};st.lang==='kk'?kkAll().then(go):go()}
