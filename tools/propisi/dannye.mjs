/* собирает site/data/propisi.json: порядок знаков, слов и фраз для прописей, от простых к сложным */
import fs from 'fs';
import {fileURLToPath} from 'url';
const P=fileURLToPath(new URL('../../site/data/',import.meta.url)),J=f=>JSON.parse(fs.readFileSync(P+f+'.json','utf8'));
const S={};for(let i=1;i<5;i++)Object.assign(S,J('strokes_'+i));
const W=J('hsk3_words').filter(w=>w[4]<5),han=t=>[...t].filter(c=>/[\u4e00-\u9fff]/.test(c)),n=c=>S[c].strokes.length,sum=t=>han(t).reduce((a,c)=>a+n(c),0),all=t=>han(t).length&&han(t).every(c=>S[c]);
const o={c:{},w:{},f:{}},was=new Set(),lv={},seen=new Set();
for(let l=1;l<5;l++){const w=W.filter(x=>x[4]===l&&all(x[0])),c=[...new Set(w.flatMap(x=>han(x[0])))].filter(x=>!was.has(x));c.forEach(x=>{was.add(x);lv[x]=l});
 o.c[l]=c.map((x,i)=>[x,n(x),i]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]).map(x=>x[0]).join('');
 o.w[l]=w.filter(x=>han(x[0]).length===[...x[0]].length&&x[0].length<4).map((x,i)=>[x[0],Math.max(...han(x[0]).map(n))*2+sum(x[0]),i]).sort((a,b)=>a[1]-b[1]||a[2]-b[2]).map(x=>x[0]);
 const mx=[0,7,9,10,11][l];o.f[l]=W.filter(x=>x[4]<=l+1&&x[5]&&all(x[5][0])&&!/[0-9A-Za-z]/.test(x[5][0])).filter(x=>{const h=han(x[5][0]);return h.length>2&&h.length<=mx&&h.every(c=>lv[c]&&lv[c]<=l)&&h.length+[...x[5][0]].filter(c=>/[，。！？、：；“”]/.test(c)).length===[...x[5][0]].length&&!seen.has(x[5][0])&&(l===1||h.some(c=>lv[c]>=l-0||x[4]===l))&&seen.add(x[5][0])}).map(x=>[x[0],sum(x[5][0])]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);}
/* свои переводы фраз, которых нет в словаре: perevod.txt, строка «фраза|en|ru|kk» */
const M=new Map(W.map(w=>[w[0],w])),T=new Map(fs.readFileSync(new URL('perevod.txt',import.meta.url),'utf8').trim().split('\n').map(x=>x.split('|')).map(x=>[x[0],x.slice(1)]));o.t={};
for(let l=1;l<5;l++)for(const w of o.f[l]){const e=M.get(w)[5];if(!e[2]||!e[3]){const t=T.get(e[0]);if(!t||t.length!==3)throw Error('нет перевода '+e[0]);o.t[e[0]]=t}}
fs.writeFileSync(P+'propisi.json',JSON.stringify(o));
for(let l=1;l<5;l++)console.log(l,[...o.c[l]].length,o.c[l].slice(0,30),o.w[l].length,o.w[l].slice(0,9).join(' '),o.f[l].length,o.f[l].slice(0,4).map(x=>M.get(x)[5][0]).join(' '));
