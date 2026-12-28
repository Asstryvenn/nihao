"""Кино: из tools/kino/text/*.txt делает site/data/kino.json и дорожки голоса site/audio/k-<фильм>-<уровень>.mp3.
Запуск: <окружение с edge-tts и pypinyin>/python tools/kino/build_kino.py ПАПКА_ДЛЯ_КУСКОВ [--dry]
Время каждого слова отдаёт сам синтезатор, по нему идёт подсветка."""
import asyncio,json,pathlib,sys,hashlib,re,subprocess
from pypinyin import lazy_pinyin,Style
R=pathlib.Path(__file__).resolve().parents[2]; K=R/'tools/kino'; tmp=pathlib.Path(sys.argv[1]); tmp.mkdir(exist_ok=True,parents=True); dry='--dry' in sys.argv
VO={'N':('zh-CN-XiaoxiaoNeural','-8%','+0Hz'),'K':('zh-CN-YunxiaNeural','-8%','+0Hz'),'M':('zh-CN-YunxiNeural','-8%','+0Hz'),'G':('zh-CN-YunjianNeural','-8%','+0Hz'),'F':('zh-CN-XiaoyiNeural','-8%','+0Hz'),'P':('zh-CN-XiaoyiNeural','-4%','+28Hz')}
PU='，。！？：；、…“”'
films={};cur=None
for f in sorted((K/'text').glob('[0-9].txt')):
    for l in f.read_text('utf-8').splitlines():
        if l.startswith('#'): cur=tuple(l[1:].split()); films[cur]=[]
        elif l.strip():
            p=l.split('|'); assert len(p)==6,l
            films[cur].append((float(p[0]),p[1],re.findall(rf'[^{PU} ]+[{PU}]*',p[2]),p[3],p[4],p[5]))
H={}
for n in ('hsk3_words','hsk3_words_5','hsk3_words_7'):
    for w in json.loads((R/f'site/data/{n}.json').read_text('utf-8')): H.setdefault(w[0],w)
G={}
for l in (K/'text/slova.txt').read_text('utf-8').splitlines() if (K/'text/slova.txt').exists() else []:
    a=l.split('|')
    if len(a)==4: G[a[0]]=a[1:]
PY=dict(x.split('=') for x in '还=hái 只=zhī 得=de 地=de 了=le 着=zhe 过=guo 都=dōu 长大=zhǎngdà 长=zhǎng 倒=dǎo 睡觉=shuìjiào 觉得=juéde 一下=yíxià 没有=méiyǒu 行=xíng 好=hǎo 差=chà 睡着=shuìzháo 重新=chóngxīn 不=bù 一=yī 还给=huán gěi 为=wèi 当=dāng 中=zhōng 干=gān 吧=ba 吗=ma 呢=ne 的=de 朝=cháo 种=zhǒng 发现=fāxiàn 干净=gānjìng 看=kàn 教训=jiàoxùn 掉=diào 起来=qǐlái 下来=xiàlái 回来=huílái 回去=huíqù 出来=chūlái 出去=chūqù 过来=guòlái 过去=guòqù'.split())if 0 else {}
PY={}
for x in '还 hái|只 zhī|得 de|地 de|了 le|着 zhe|都 dōu|长大 zhǎngdà|睡着 shuìzháo|还给 huángěi|干 gān|为 wèi|当 dāng|睡觉 shuìjiào|觉得 juéde|不 bù|一 yī|的 de|没 méi|没有 méiyǒu|重新 chóngxīn|行 xíng|吧 ba|啊 a|过 guò|倒 dǎo|好玩儿 hǎowánr|一点儿 yìdiǎnr|有点儿 yǒudiǎnr|女孩儿 nǚháir|玩儿 wánr|哪儿 nǎr|这儿 zhèr|想起来 xiǎngqǐlai|谁 shéi|第二 dì’èr|企鹅 qǐ’é|看看 kànkan|慢慢 mànmàn|快 kuài'.split('|'): a,b=x.split(' '); PY[a]=b
def py(w):
    if w in PY: return PY[w]
    if w in H and '/' not in H[w][1]: return H[w][1]
    return ''.join(lazy_pinyin(w,style=Style.TONE))
def fix(k,i,ws):
    """контекст: 只 «только» против счётного слова, 长 «расти», 过 после глагола"""
    w=ws[i];p=ws[i-1] if i else '';n=ws[i+1] if i+1<len(ws) else ''
    if w=='只' and n and n[0] in '看想要是能剩有' and p not in ('一','三','第一','第二'): return 'zhǐ'
    if w=='长' : return 'zhǎng'
    if w=='还' and n=='给': return 'huán'
    if w=='过' and p in('杀','走','翻','答应'): return 'guo'
    if w=='得' and n in('走','赶紧') : return 'de'
    return None
miss={};out={};segs=[]
for (f,lv),L in films.items():
    rows=[]
    for t,v,ws,ru,en,kk in L:
        W=[]
        cl=[w.strip(PU) for w in ws]
        for i,w in enumerate(ws):
            c=cl[i]; 
            if not c: continue
            W.append([c,fix(f,i,cl) or py(c),w[len(c):] if w.startswith(c) else ''])
            if c not in G and not(c in H and H[c][2]): miss[c]=miss.get(c,0)+1
        rows.append([t,v,W,ru,en,kk])
    out[f+'-'+lv]=rows
if miss: (K/'text/net.txt').write_text('\n'.join(miss),'utf-8'); print('без перевода',len(miss))
if dry:
    for k,r in out.items(): print(k,' / '.join(' '.join(f'{w[0]}{w[1]}' for w in x[2]) for x in r)[:100000])
    sys.exit()
import edge_tts
async def one(g,v,txt):
    n=hashlib.md5((v+txt+str(VO[v])).encode()).hexdigest(); a,b=tmp/(n+'.mp3'),tmp/(n+'.json')
    if b.exists(): return n
    async with g:
        for w in (1,3,8,15):
            try:
                c=edge_tts.Communicate(txt,VO[v][0],rate=VO[v][1],pitch=VO[v][2],boundary='WordBoundary'); buf=b'';W=[]
                async for x in c.stream():
                    if x['type']=='audio': buf+=x['data']
                    elif x['type']=='WordBoundary': W.append([x['text'],x['offset']/1e7,(x['offset']+x['duration'])/1e7])
                if len(buf)<800 or not W: raise RuntimeError('пусто')
                a.write_bytes(buf); b.write_text(json.dumps(W,ensure_ascii=False)); return n
            except Exception as e: last=e; await asyncio.sleep(w)
        print('НЕ ВЫШЛО',txt,str(last)[:80])
async def main():
    g=asyncio.Semaphore(8); J=[(r[1],''.join(w[0]+w[2] for w in r[2])) for L in out.values() for r in L]
    return await asyncio.gather(*[one(g,*j) for j in J])
N=iter(asyncio.run(main()))
SR=24000; res={}
for k,L in out.items():
    pcm=bytearray(); rows=[]; end=0
    for r in L:
        n=next(N); W=json.loads((tmp/(n+'.json')).read_text()); raw=subprocess.run(['ffmpeg','-v','error','-i',str(tmp/(n+'.mp3')),'-f','s16le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout
        t=max(r[0],end+.15)
        if t-r[0]>1.2: print(k,'сдвиг',round(t-r[0],1),r[0],''.join(w[0] for w in r[2]))
        p=int(t*SR)*2; pcm+=b'\0'*(p-len(pcm)); pcm+=raw; end=t+W[-1][2]+.05
        # время по знакам: слово синтезатора может не совпасть с нашим
        ch=[]
        for x,a,b in W:
            x=re.sub(r'[^\u3400-\u9fff]','',x)
            for i in range(len(x)): ch.append((a+(b-a)*i/len(x),a+(b-a)*(i+1)/len(x)))
        i=0; ws=[]
        for z,p2,pu in r[2]:
            m=len(z); c=ch[i:i+m]; i+=m
            ws.append([z,p2,pu,round(t+(c[0][0] if c else 0),2),round(t+(c[-1][1] if c else 0),2)])
        if i!=len(ch): print(k,'знаки не сошлись',i,len(ch),''.join(w[0] for w in r[2]))
        rows.append([round(t,2),round(end,2),r[1],ws,r[3],r[4],r[5]])
    (tmp/'x.pcm').write_bytes(pcm); subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ac','1','-ar',str(SR),'-i',str(tmp/'x.pcm'),'-b:a','48k',str(R/f'site/audio/k-{k}.mp3')],check=True)
    res[k]=rows
meta=json.loads((K/'text/filmy.json').read_text('utf-8')); 
ok=json.loads((K/'text/yt_ok.json').read_text('utf-8'))
Y=[{'v':x[0],'k':x[1],'g':x[2],'l':int(x[3]),'z':x[4],'t':[x[5],x[6],x[7]],'m':int(x[8]),'c':x[9]} for x in (l.split('|') for l in (K/'text/youtube.txt').read_text('utf-8').splitlines()) if x[0] in ok]
O=[{k:v for k,v in o.items() if k!='s'} for o in json.loads((K/'text/old.json').read_text('utf-8'))]
(R/'site/data/kino.json').write_text(json.dumps({**meta,'s':res,'g':G,'y':Y,'o':O},ensure_ascii=False,separators=(',',':')),'utf-8')
print('готово',{k:len(v) for k,v in res.items()})
