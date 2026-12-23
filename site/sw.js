// Офлайн-кэш. При обновлении сайта поменяй номер здесь и во всех ?v= в index.html.
const V='7',C='nihao-'+V;
const CORE=['./','index.html','css/app.css','css/plus.css','css/leaflet.css','css/neo.css','css/v4.css','css/v5.css','assets/mascot/wave.webp','assets/mascot/front.webp','assets/mascot/side.webp','assets/mascot/back.webp','assets/mascot/face.webp','js/leaflet.js','js/data.js','js/bank.js','js/bank2.js','js/bank3.js','js/bank4.js','js/opten.js','js/labs.js','js/labs2.js','js/zh.js','js/srv.js','js/i18n.js','js/content.js','js/core.js','js/art.js','js/live.js','js/study.js','js/plan.js','js/essay.js','js/chance.js','js/unix.js','js/uni.js','js/views.js','js/my.js','js/learn.js','js/hsk.js','js/major.js','js/mentor.js','js/lesson.js','js/boot.js','js/vendor/hanzi-writer.min.js','data/csca_tasks.json','data/hsk3_words.json','data/voice.json','data/hsk3_grammar.json','data/scenes.json','img/icon.svg','img/hero.webp','img/hero-m.webp','img/relief.webp','manifest.webmanifest'].map(x=>/^(js|css|data)\//.test(x)?x+'?v='+V:x);
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin||new URL(r.url).pathname.startsWith('/api/'))return;
  const keep=x=>{if(x.ok){const y=x.clone();caches.open(C).then(c=>c.put(r,y))}return x};
  if(r.mode==='navigate'){e.respondWith(fetch(r).then(keep).catch(()=>caches.match(r,{ignoreSearch:true}).then(x=>x||caches.match('index.html'))));return}
  e.respondWith(caches.match(r).then(x=>x||fetch(r).then(keep)))});
