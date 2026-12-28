"""Новые темы (tools/uroki/new1..4.txt) в site/data/uroki.json. Пиньинь ставится сам, спорные чтения заданы ниже."""
import json,re,pathlib
from pypinyin import lazy_pinyin,Style
R=pathlib.Path(__file__).resolve().parents[2]; U=json.loads((R/'site/data/uroki.json').read_text('utf8')); X=U.pop('x')
U={k:v for k,v in U.items() if not v.get('new')}
W={}
for n in ('hsk3_words','hsk3_words_5','hsk3_words_7'):
    for w in json.loads((R/f'site/data/{n}.json').read_text('utf8')): W.setdefault(w[0],w)
PU='，。！？：；、…“”‘’'
PY=dict(x.split('=') for x in '得=de|地=de|了=le|着=zhe|都=dōu|还=hái|只=zhǐ|觉得=juéde|的=de|吧=ba|吗=ma|呢=ne|谁=shéi|没=méi|不=bù|一=yī|长=cháng|好=hǎo|行=xíng|为=wèi|种=zhǒng|过=guò|把=bǎ|喂=wéi|和=hé|大夫=dàifu|睡觉=shuìjiào|啊=a|安娜=Ānnà|北京=Běijīng|西安=Xī’ān|中国=Zhōngguó|王=Wáng|李=Lǐ|小白=Xiǎobái|春节=Chūnjié|哪里=nǎlǐ|朋友们=péngyoumen|孩子们=háizimen|老人们=lǎorénmen|同学们=tóngxuémen|花=huā|发=fā|当=dāng|少=shǎo|种花=zhònghuā|长高=zhǎnggāo|便宜=piányi|中=zhōng|往=wǎng|会=huì'.split('|'))
miss=set(); FIX={('一','只'):'zhī',('两','只'):'zhī'}
def seg(t):
    o=[];A=re.findall(rf'[{PU}]+|[^{PU} ]+',t)
    for i,w in enumerate(A):
        if w[0] in PU: o.append(w); continue
        p=A[i-1] if i else ''; n=A[i+1] if i+1<len(A) else ''
        if w=='只' and p in ('一','两','三'): y='zhī'
        elif w=='得' and p and n and p in ('我','你','他'): y='děi'
        elif w=='种' and n in ('花','树'): y='zhòng'
        elif w=='种' and p in ('多',): y='zhòng'
        elif w in PY: y=PY[w]
        elif w in W and '/' not in W[w][1]: y=W[w][1].replace(' ','')
        else: y=''.join(lazy_pinyin(w,style=Style.TONE)); (miss.add(w) if w not in X else 0)
        o.append(w+'='+y)
    return '/'.join(o)
cnt={};n=0;cur=None
for f in ('new1','new2','new3','new4'):
    for l in (R/f'tools/uroki/{f}.txt').read_text('utf8').splitlines():
        if not l.strip(): continue
        if l[0]=='#':
            a=l[1:].split('|'); lv=a[0]; base=max(int(k.split(':')[1]) for k in U if k.startswith(lv+':'))+1
            cur={'d':[],'t':[],'q':[],'n':[a[1],a[2],a[3]],'w':{'l':[],'k':'essay','f':''},'new':1}; U[f'{lv}:{base}']=cur; continue
        k,r=l[0],l[2:].split('|')
        if k in 'AB': assert len(r)==4,l; cur['d'].append([k,seg(r[0]),r[1],r[2],r[3]])
        elif k=='t': assert len(r)==4,l; cur['t'].append([seg(r[0]),r[1],r[2],r[3]])
        elif k in '+-': cur['q'].append([seg(r[0]),int(k=='+')])
        elif k=='w': cur['w']['p']=r
        elif k=='l': cur['w']['l'].append(r)
        elif k=='h': cur['w']['h']=r[0].split()
        elif k=='s': assert len(r)==4,l; cur['w']['s']=[seg(r[0]),r[1],r[2],r[3]]
for k,v in U.items(): assert v['d'] and v['t'] and v['q'] and v['w'].get('s') and v['w']['h'],k
print({l:sum(k[0]==l for k in U) for l in '1234'},'слов вне HSK',len(miss)); print(' '.join(sorted(miss)))
for l in (R/'tools/uroki/new_slova.txt').read_text('utf8').splitlines():
    z,e,r,k=l.split('|'); X.setdefault(z,[PY.get(z) or ''.join(lazy_pinyin(z,style=Style.TONE)),e,r,k])
print('ещё без перевода',[m for m in miss if m not in X])
U['x']=X; (R/'site/data/uroki.json').write_text(json.dumps(U,ensure_ascii=False,separators=(',',':')),'utf8')
