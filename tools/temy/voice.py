"""Озвучка фраз уровней HSK 1 и 2: пачки по 60 фраз site/audio/fr-<уровень>-<n>.mp3, адреса в site/data/voice.json"""
import asyncio,json,pathlib,sys,hashlib,subprocess,re
import edge_tts
R=pathlib.Path(__file__).resolve().parents[2]; tmp=pathlib.Path(sys.argv[1]); tmp.mkdir(exist_ok=True,parents=True)
VO=['zh-CN-XiaoxiaoNeural','zh-CN-YunxiNeural','zh-CN-XiaoyiNeural','zh-CN-YunjianNeural']
A={l:[x[0].replace(' ','') for x in json.loads((R/f'site/data/frazy_{l}.json').read_text('utf8'))] for l in (1,2)}
f=lambda t,v:tmp/(hashlib.md5((v+t).encode()).hexdigest()+'.mp3')
async def one(g,t,v):
    p=f(t,v)
    if p.exists(): return
    async with g:
        for w in (1,4,10,20):
            try:
                b=b''
                async for x in edge_tts.Communicate(t,v,rate='-10%').stream():
                    if x['type']=='audio': b+=x['data']
                if len(b)<800: raise RuntimeError('пусто')
                q=p.with_suffix('.r'); q.write_bytes(b); subprocess.run(['ffmpeg','-v','error','-y','-f','mp3','-i',str(q),'-b:a','32k','-write_xing','0','-id3v2_version','0','-f','mp3',str(p)],check=True); q.unlink(); return
            except Exception as e: last=e; await asyncio.sleep(w)
        print('нет',t,str(last)[:60],flush=True)
async def main():
    g=asyncio.Semaphore(10); await asyncio.gather(*[one(g,t,VO[i%4]) for l in A for i,t in enumerate(A[l])])
asyncio.run(main())
V=json.loads((R/'site/data/voice.json').read_text('utf8')); V['i']={k:v for k,v in V['i'].items() if not V['p'][v[0]].startswith('fr-')}
for l in A:
    for n in range(0,len(A[l]),60):
        name=f'fr-{l}-{n//60}'; 
        if name not in V['p']: V['p'].append(name)
        pi=V['p'].index(name); buf=b''
        for i in range(n,min(n+60,len(A[l]))):
            t=A[l][i]; p=f(t,VO[i%4])
            if t in V['i'] or not p.exists(): continue
            b=p.read_bytes(); V['i'][t]=[pi,len(buf),len(b)]; buf+=b
        (R/f'site/audio/{name}.mp3').write_bytes(buf)
(R/'site/data/voice.json').write_text(json.dumps(V,ensure_ascii=False,separators=(',',':')),'utf8'); print('готово',len(V['i']))
