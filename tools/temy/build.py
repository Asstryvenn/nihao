"""Раскладывает фразы (tools/temy/frazy.json) по темам (site/data/temy.json) и пишет site/data/frazy_1..4.json и frazy_5.json (китайский CSCA).
Запись: [слова через пробел, пиньинь слов через пробел, русский, английский, казахский или '', номер темы]"""
import json,re,pathlib,collections,random
from pypinyin import lazy_pinyin,Style
R=pathlib.Path(__file__).resolve().parents[2]; S=json.loads((R/'tools/temy/frazy.json').read_text('utf8')); T=json.loads((R/'site/data/temy.json').read_text('utf8'))
W={}
for n in ('hsk3_words','hsk3_words_5','hsk3_words_7'):
    for w in json.loads((R/f'site/data/{n}.json').read_text('utf8')): W.setdefault(w[0],w)
PU='，。！？：；、…“”‘’《》'
PY=dict(x.split('=') for x in '得=de|地=de|了=le|着=zhe|都=dōu|还=hái|只=zhǐ|觉得=juéde|的=de|吧=ba|吗=ma|呢=ne|谁=shéi|没=méi|不=bù|一=yī|长=cháng|好=hǎo|行=xíng|为=wèi|干=gàn|种=zhǒng|过=guò|把=bǎ|看看=kànkan'.split('|'))
def split(w):
    if w in W or len(w)==1: return [w]
    for k in range(len(w)-1,0,-1):
        if w[:k] in W: return [w[:k]]+split(w[k:])
    return [w[0]]+split(w[1:])
def py(w,whole=None):
    if w in PY: return PY[w]
    if w in W and '/' not in W[w][1]: return W[w][1].replace(' ','')
    return ''.join(lazy_pinyin(w,style=Style.TONE))
def row(x):
    out=[];p=[]
    for w in x[1]:
        if w in PU:
            if out: out[-1]+=w
            continue
        for a in split(w): out.append(a); p.append(py(a))
    for i,a in enumerate(out):# 只 как счётное слово
        if a=='只' and i and out[i-1] in ('一','两','三','四','五','几','这','那','哪','六','七','八','九','十'): p[i]='zhī'
        if a=='长' and i+1<len(out) and out[i+1] in ('大','得','高'): p[i]='zhǎng'
        if a=='得' and i+1<len(out) and i and p[i-1] in ('wǒ','nǐ','tā','nǐmen','wǒmen','tāmen'): p[i]='děi'
        if a=='还' and i+1<len(out) and out[i+1] in ('给','了'): p[i]='huán'
    d=lambda t:re.sub(r'\s*\u2014\s*',' - ',t).strip(); return [' '.join(out),' '.join(p),d(x[3]),d(x[4]),d(x[5])]
CN={};KN={}
random.seed(11); random.shuffle(S)
df=collections.Counter(w for x in S for w in set(x[1]))
def lay(items,topics,cap):
    idx=[set(t[1]) for t in topics]; B=[[] for _ in topics]; rest=[]
    for x in items:
        c=[(sum(1/(df[w]**.5) for w in set(x[1]) if w in s),i) for i,s in enumerate(idx)]; c=[z for z in c if z[0]>0]; c.sort(reverse=True)
        for s,i in c:
            if len(B[i])<cap: B[i].append(x); break
        else: rest.append(x)
    for x in rest:
        i=min(range(len(B)),key=lambda j:len(B[j]))
        if len(B[i])<cap: B[i].append(x)
    return B
def put(n,B,k):
    o=[]
    for i,b in enumerate(B):
        b.sort(key=lambda x:len(x[1])); b=b[:len(b)//k*k]
        o+=[row(x)+[i] for x in b]
    (R/f'site/data/frazy_{n}.json').write_text(json.dumps(o,ensure_ascii=False,separators=(',',':')),'utf8')
    CN[str(n)]=[len(b)//k for b in B]; KN[str(n)]=k
    print(n,len(o),'уроков',len(o)//k,[len(b)//k for b in B],(R/f'site/data/frazy_{n}.json').stat().st_size//1000,'КБ')
by=lambda l:[x for x in S if x[2]==l]
low=[len(re.sub(f'[{PU}]','',x[0])) for x in S]
a1=by(1);put(1,lay(a1,T['1'],len(a1)//len(T['1'])//6*6+18),6)
a2=by(2);put(2,lay(a2,T['2'],len(a2)//len(T['2'])//5*5+20),5)
a3=by(3);a4=by(4);h3,c3=a3[:1590],a3[1590:];h4,c4=a4[:1620],a4[1620:]
put(3,lay(h3,T['3'],120),6);put(4,lay(h4,T['4'],114),6)
C=T['3'][:15]+T['4'][:16]
B=lay(c3,T["3"][:15],63)+lay(c4,T["4"][:16],84);put(5,B,7)
(R/'site/data/temy.json').write_text(json.dumps({**{k:T[k] for k in '1234'},'5':[[t[0],[]] for t in C],'n':CN,'k':KN},ensure_ascii=False,separators=(',',':')),'utf8')
