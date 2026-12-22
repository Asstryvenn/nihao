/* ---------- запуск ---------- */
head();foot();
if(window.claude?.hot?.ready)window.claude.hot.ready(d=>{if(d){merge(d);head();foot()}route();bootOff()});else{route();bootOff()}
