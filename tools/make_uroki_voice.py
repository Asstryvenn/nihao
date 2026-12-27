"""Озвучка новых уроков HSK (site/data/uroki.json): диалоги двумя голосами, тексты и образцы одним.
Запуск: python tools/make_uroki_voice.py ПАПКА_ДЛЯ_КУСКОВ     (нужен edge-tts)
Каждый раздел уходит в audio/ur-<уровень>-<раздел>.mp3, адреса фраз дописываются в data/voice.json."""
import asyncio,json,pathlib,sys,hashlib
import edge_tts
root=pathlib.Path(__file__).resolve().parent.parent/'site'; tmp=pathlib.Path(sys.argv[1]); tmp.mkdir(exist_ok=True)
U=json.loads((root/'data/uroki.json').read_text('utf-8')); A,B='zh-CN-XiaoxiaoNeural','zh-CN-YunxiNeural'
U.pop('x',None)
Z=lambda t:''.join(y.split('=')[0] for y in t.split('/'))   # «你=nǐ/好=hǎo» -> «你好»
def lines(u): return [(Z(x[1]),B if x[0]=='B' else A) for x in u['d']]+[(Z(x[0]),A) for x in u['t']]+[(Z(x[0]),A) for x in u['q']]+[(Z(u['w']['s'][0]),A)]
f=lambda t,v:tmp/(hashlib.md5((v+t).encode()).hexdigest()+'.mp3')
bad=[]
async def one(g,t,v):
    p=f(t,v)
    if p.exists() and p.stat().st_size>800: return
    async with g:
        for w in (1,3,8):
            try: await edge_tts.Communicate(t,v,rate='-10%').save(str(p)); return
            except Exception as e: last=e; await asyncio.sleep(w)
        bad.append((t,str(last)[:80]))
async def main():
    g=asyncio.Semaphore(6); await asyncio.gather(*[one(g,t,v) for u in U.values() for t,v in lines(u)])
asyncio.run(main())
print('не вышло',len(bad),bad[:3])
if bad: sys.exit(1)
V=json.loads((root/'data/voice.json').read_text('utf-8')); old={n for n in V['p'] if n.startswith('ur-')}
V['i']={k:v for k,v in V['i'].items() if V['p'][v[0]] not in old}
for k,u in U.items():
    n='ur-'+k.replace(':','-')
    if n not in V['p']: V['p'].append(n)
    pi=V['p'].index(n); buf=b''
    for t,v in lines(u):
        if t in V['i']: continue
        b=f(t,v).read_bytes(); V['i'][t]=[pi,len(buf),len(b)]; buf+=b
    (root/'audio'/(n+'.mp3')).write_bytes(buf)
(root/'data/voice.json').write_text(json.dumps(V,ensure_ascii=False,separators=(',',':')),'utf-8')
print('готово',len(V['i']),'фраз')
