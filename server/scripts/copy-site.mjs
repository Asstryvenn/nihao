/* Кладёт сайт в public/ и включает в нём сервер */
import { cpSync, rmSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const at = p => fileURLToPath(new URL(p, import.meta.url));
const from = [at('../../site'), at('../../docs')].find(p => existsSync(p + '/index.html'));
if (!from) throw new Error('Не нашёл папку сайта');
rmSync(at('../public'), { recursive: true, force: true });
cpSync(from, at('../public'), { recursive: true, filter: p => !/\/z[a-z]+\.html$/.test(p) });
const f = at('../public/js/content.js'), s = readFileSync(f, 'utf8'), n = s.replace("const SERVER={api:''", "const SERVER={api:'/api'");
if (n === s) throw new Error('Не нашёл SERVER в content.js');
/* кнопка Google включается, когда заданы ключи */
const g = process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET ? n.replace("api:'/api',google:false", "api:'/api',google:true") : n;
writeFileSync(f, g);
console.log('Сайт скопирован в public/');
