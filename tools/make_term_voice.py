"""Озвучка терминов CSCA и новых диалогов. Запуск: python tools/make_term_voice.py ПАПКА_ДЛЯ_КУСКОВ (нужен edge-tts)"""
import asyncio,json,pathlib,sys,hashlib,edge_tts,re
root=pathlib.Path(__file__).resolve().parent.parent/'site'; tmp=pathlib.Path(sys.argv[1]); tmp.mkdir(exist_ok=True)
T=json.loads((root/'data/terms.json').read_text('utf-8')); S=json.loads((root/'data/scenes.json').read_text('utf-8')); VO=('zh-CN-XiaoxiaoNeural','zh-CN-YunxiNeural')
V=json.loads((root/'data/voice.json').read_text('utf-8')); old={i for i,n in enumerate(V['p']) if re.match(r'(tm|dn)-',n)}; V['i']={k:v for k,v in V['i'].items() if v[0] not in old}
P={f'tm-{k}':[(0,x,'-15%') for a in v for x in (a[0],a[6])] for k,v in T.items()}
for s in S:
    l=[(int(x[0]=='B'),x[1],'-10%' if s['l']<4 else '-4%') for x in s['s'] if x[1] not in V['i']]
    if l: P.setdefault(f"dn-{s['l']}",[]).extend(l)
f=lambda v,t,r:tmp/(hashlib.md5(f'{v}{r}{t}'.encode()).hexdigest()+'.mp3'); bad=[]
async def one(g,v,t,r):
    p=f(v,t,r)
    if p.exists() and p.stat().st_size>800: return
    async with g:
        for w in (1,3,8):
            try: await edge_tts.Communicate(t,VO[v],rate=r).save(str(p)); return
            except Exception as e: last=e; await asyncio.sleep(w)
        bad.append((t,str(last)[:80]))
async def main():
    g=asyncio.Semaphore(8); await asyncio.gather(*[one(g,*x) for l in P.values() for x in l])
asyncio.run(main()); print('не вышло',len(bad),bad[:3])
if bad: sys.exit(1)
for n,l in P.items():
    if n not in V['p']: V['p'].append(n)
    pi=V['p'].index(n); buf=b''
    for v,t,r in l:
        if t in V['i']: continue
        b=f(v,t,r).read_bytes(); V['i'][t]=[pi,len(buf),len(b)]; buf+=b
    (root/'audio'/(n+'.mp3')).write_bytes(buf); print(n,len(buf)//1024,'КБ')
(root/'data/voice.json').write_text(json.dumps(V,ensure_ascii=False,separators=(',',':')),'utf-8')
