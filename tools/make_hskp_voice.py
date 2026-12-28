"""Озвучка пробников HSK двумя голосами. Запуск: python tools/make_hskp_voice.py ПАПКА_ДЛЯ_КУСКОВ (нужен edge-tts)"""
import asyncio,json,pathlib,sys,hashlib,edge_tts
root=pathlib.Path(__file__).resolve().parent.parent/'site'; tmp=pathlib.Path(sys.argv[1]); tmp.mkdir(exist_ok=True)
J=json.loads((root/'data/hskp.json').read_text('utf-8')); VO=('zh-CN-XiaoxiaoNeural','zh-CN-YunxiNeural'); RT={'1':'-25%','2':'-20%','3':'-12%','4':'-6%','5':'+0%','6':'+0%'}
def lines(l,P):
    o=[]
    for w,s in P.get('G',[]): o+=[(0,s)]
    for k in('D','D2','D1'):
        for t,q,_ in P.get(k,[]): o+=[tuple(x) for x in t]+[(0,q)]
    for t in P.get('T',[]):
        if l!='2': o.append((t[3],t[0]))   # на HSK 2 это чтение
    for t,q,_ in P.get('L',[]): o.append((1,t))
    for t,q in P.get('X',[]): o+=[tuple(x) for x in t]+[(0,x[0]) for x in q]
    return o
f=lambda t,v,r:tmp/(hashlib.md5(f'{v}{r}{t}'.encode()).hexdigest()+'.mp3'); bad=[]
async def one(g,t,v,r):
    p=f(t,v,r)
    if p.exists() and p.stat().st_size>800: return
    async with g:
        for w in (1,3,8):
            try: await edge_tts.Communicate(t,VO[v],rate=r).save(str(p)); return
            except Exception as e: last=e; await asyncio.sleep(w)
        bad.append((t,str(last)[:80]))
async def main():
    g=asyncio.Semaphore(8); await asyncio.gather(*[one(g,t,v,RT[l]) for l,P in J.items() for v,t in lines(l,P)])
asyncio.run(main()); print('не вышло',len(bad),bad[:3])
if bad: sys.exit(1)
V=json.loads((root/'data/voice.json').read_text('utf-8')); old={i for i,n in enumerate(V['p']) if n.startswith('hp-')}
V['i']={k:v for k,v in V['i'].items() if v[0] not in old}; sz=0
for l,P in J.items():
    L=lines(l,P); N=60
    for c in range(0,len(L),N):
        n=f'hp-{l}-{c//N}'
        if n not in V['p']: V['p'].append(n)
        pi=V['p'].index(n); buf=b''
        for v,t in L[c:c+N]:
            if t in V['i']: continue
            b=f(t,v,RT[l]).read_bytes(); V['i'][t]=[pi,len(buf),len(b)]; buf+=b
        (root/'audio'/(n+'.mp3')).write_bytes(buf); sz+=len(buf)
(root/'data/voice.json').write_text(json.dumps(V,ensure_ascii=False,separators=(',',':')),'utf-8'); print('готово',len(V['i']),'фраз',sz//1024,'КБ')
