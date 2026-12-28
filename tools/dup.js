const fs=require('fs'),vm=require('vm');const h=fs.readFileSync('index.html','utf8');const files=[...h.matchAll(/src="(js\/[^"?]+)/g)].map(m=>m[1]);
// склейка в один скрипт: повтор имени даёт ошибку разбора
let ok=[];for(const f of files){const s=fs.readFileSync(f,'utf8');ok.push(s)}
let acc='';for(let i=0;i<files.length;i++){const t=acc+'\n;'+ok[i];try{new vm.Script(t);acc=t}catch(e){console.log(files[i],e.message);acc=t}}
console.log('checked',files.length)
